# HTTP 连接区块链代码分析（chainmaker-smartplugin）

## 1. 目标与范围
本文档聚焦插件中“HTTP 直连区块链”的实现链路，覆盖：

- 前端配置入口（新增链 / 新增账户时的 HTTP 连通性检测）
- SDK 初始化时的 HTTP 参数注入
- TLS 与代理证书上传逻辑（仅 gRPC + TLS 依赖代理）
- HTTP 请求封装与 DID 业务的外部 HTTP 调用

> 说明：当前插件协议选项中 gRPC 被禁用，默认主路径为 HTTP 直连。

---

## 2. 数据模型：HTTP 能力如何在链配置中表达

`Chain` 类型通过两个字段表达 HTTP 连接能力：

- `protocol`: `'GRPC' | 'HTTP'`
- `httpSupport?: boolean`

其中 `isSupportHTTP` 的判断逻辑非常直接：`chain.protocol === 'HTTP'`。

这意味着 HTTP 是否启用主要由协议选择驱动，后续 SDK 初始化和连通性校验都依赖该结果。

---

## 3. 入口流程一：新增区块链网络（ChainNewPage）

当用户点击“添加区块链网络”时，核心逻辑如下：

1. 组装 `chain` 配置，并设置 `httpSupport: isSupportHTTP(values)`。
2. 若 `chain.httpSupport === true`：
   - 调用 `getChainVersion(http[s]://nodeIp)` 请求 `/v1/getversion` 做连通性探测。
   - 若失败：
     - `e.code === 0 && tlsEnable === true` 认为是 HTTPS/TLS 证书信任问题，弹出 TLS 提示。
     - 其他错误走通用链连接失败提示。
3. 若非 HTTP 且启用 TLS（即传统代理路径）：
   - 通过 `uploadCerts` 把用户 TLS 证书/私钥上传到代理服务，返回托管文件名。
4. 探测成功后再调用 `getChainConfig` 拉链配置，回填 `version`、`enableGas` 并落库存储。

这个设计把“HTTP 可达性校验”前置到链添加阶段，能较早暴露节点不可达或证书问题。

---

## 4. 入口流程二：新增账户（AccountNew）

在“链已存在但未完成连接信息”的场景，新增账户时仍会做一次 HTTP 健康检查：

1. 条件：`chain.protocol === 'HTTP' && !chain.version`
2. 动作：再次调用 `getChainVersion(http[s]://nodeIp)`
3. 失败处理：
   - `code === 0 && tlsEnable`：提示 HTTPS 证书信任问题
   - 其他失败：非官方链直接报链连接失败；官方链有兼容分支
4. 成功后通过 `updateChainConfig` 补全链信息，再继续账户入库

这保证了“先有链配置、后补账户”的路径与“首次添加链”获得一致的 HTTP 校验行为。

---

## 5. SDK 初始化：HTTP 参数如何进入底层调用

所有业务（系统合约查询、用户合约调用等）最终通过 `initChainSdk` 初始化 SDK 客户端。关键点：

- 节点配置传入：`nodeAddr`、`tlsEnable`、`httpSupport`
- 当 `tlsEnable` 为真时，会额外传入证书文件名和 `hostName`
- 代理配置从插件设置读取：`proxyHostname` / `proxyHostnameTls`

因此，HTTP 模式下仍共享同一套 SDK 初始化入口，只是通过 `httpSupport` 切换底层通信行为。

---

## 6. HTTP 请求实现细节

### 6.1 链连通性探测：`getChainVersion`

`getChainVersion(hostName)` 使用 `XMLHttpRequest` 发送 `GET ${hostName}/v1/getversion`：

- `status === 200`：解析 JSON 返回
- `onerror`：reject `{ code: 0 }`（用于区分“网络/证书层失败”）
- 其他状态：reject `{ code: xhr.status }`

代码中把 `code=0` 当作网络层异常信号，用于驱动“TLS 证书信任”提示弹窗。

### 6.2 通用 HTTP 封装：`httpsRequest`

`src/services/http.ts` 提供通用 POST 请求封装：

- 默认 `content-type: application/json`
- 支持 `data`（自动 JSON 序列化）或 `body`
- 仅 `status === 200` 视为成功，返回 JSON.parse 后对象

该封装目前主要用于 DID 相关的链下服务接口调用。

---

## 7. DID 业务中的 HTTP 链下调用

`src/services/did.ts` 中，除链上合约查询外，还通过 `httpsRequest` 调外部 DID 服务（如 VC 列表查询、随机数校验接口）。

特点：

- 与链上 SDK 调用并行存在（链上查 DID 文档 + 链下取 VC 列表）
- 统一走 JSON POST
- 出错后偏向“视图层兼容展示”（多数 catch 返回空值而非直接抛错）

这部分属于“HTTP 连接区块链生态”的补充链路：并不直接访问节点 RPC，而是访问 DID 平台服务。

---

## 8. 官方链配置中的 HTTP 预置

官方内置链里，`chainmaker_testnet_pk` 和 `chainmaker_pk` 都预置：

- `protocol: HTTP`
- `httpSupport: true`
- `tlsEnable: false`

这与前文逻辑一致：PK 链主走 HTTP 直连，不依赖双向 TLS 证书上传代理。

---

## 9. 关键结论

1. **HTTP 是当前主通信路径**：UI 上 gRPC 已禁用，核心判定是 `protocol === 'HTTP'`。
2. **连通性校验前置且双入口复用**：新增链和新增账户都会调用 `/v1/getversion`。
3. **TLS 问题通过 `code=0` 归类提示**：便于提示用户处理浏览器证书信任。
4. **SDK 入口统一**：HTTP/gRPC 共享 `initChainSdk`，依靠 `httpSupport` 与 TLS字段分支。
5. **链上 + 链下并行**：DID 模块同时使用 SDK（链上）与 `httpsRequest`（链下服务）。

---

## 10. 可优化建议（可选）

1. **统一错误码语义**：当前 `code=0` 既可能是证书错误也可能是网络故障，建议细化分类。
2. **`httpsRequest` 增强健壮性**：
   - 增加超时与 `responseType` 保护
   - 非 JSON 返回时避免 `JSON.parse` 直接抛错
3. **抽离“链连通性检测服务”**：把 `getChainVersion` 与弹窗分支从页面组件下沉，便于复用与单测。
4. **补充观测埋点**：对 `getversion` 失败原因（DNS、TLS、超时、4xx/5xx）做更细粒度统计。
