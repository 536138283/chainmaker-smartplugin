[TOC]

## 一、开启http链配置

> 链节点配置文件 `chainmaker.yml`， 默认路径如：`/chainmaker-go/build/release/chainmaker-v2.3.0-wx-org1.chainmaker.org/config/wx-org1.chainmaker.org/chainmaker.yml`
![授权允许访问](./deploy/doc/http/chain_config.png)
1. 开启网关配置：`enabled` 设置为 `true`

2. 修改tls验证方式：`tls.mode` 可根据需求进行设置
- 只支持http访问（禁用tls）： `disble`
- 使用https（tls单向验证）： `oneway`
- 使用grps（tls双向验证）： `twoway`

3. 如果在外网环境使用https时，建议将节点下的自签证书更换为机构颁发的证书； 开发是可以使用节点自签证书，但需要再客户端`授权允许访问自签证书https站点` 或者 `安装信任节点自签名证书`.

## 二、授权允许访问自签证书https站点

1. 通过chrome浏览器访问链节点https接口，并授权允许访问：https://`链接节点地址`/v1/getversion

![授权允许访问](./deploy/doc/http/tls_allow1.png)
![授权允许访问](./deploy/doc/http/tls_allow2.png)


## 三、安装信任节点自签名证书
> 下载证书文件、点击安装tls证书
![ca位置](./deploy/doc//http/ca.png)


1. Windows:


> <a href="https://msdn.microsoft.com/zh-cn/library/cc750534.aspx" target="_blank">Installing a root certificate on Windows</a>
下载证书后，双击证书，根据指引安装证书。证书安装过程，要确保证书存储到受信任的根证书颁发机构下。

![ca位置](./deploy/doc//http/windows_rootca.jpeg)

2. Mac根证书安装信任

> 双击ca证书通过钥匙串打开

![ca位置](./deploy/doc//http/mac_ca1.png)

> 再列表中双击证书打开证书详情，点击选择始终信任，然后关闭证书详情

![ca位置](./deploy/doc//http/mac_ca2.png)


3. 设置本地代理，将链接节点地址代理至证书域名

> 安装完证书，如果是通过ip访问链节点，则浏览器会提示`ERR_CERT_COMMON_NAME_INVALID` 需要使用本地代理将ip代理至证书指定的hostName. 可通过选项`高级`，查看具体信息找到 `hostname`

![ca位置](./deploy/doc//http/proxy_host1.png)
![ca位置](./deploy/doc//http/proxy_host2.png)