# ChainMaker SmartPlugin

> ChainMaker钱包插件，插件支持的是底链V2.1版本即是2.x以上

## 项目介绍

```
├── chainmaker-pb-files # 数据格式PB源文件-只读文件
├── grpc-web # PB文件生成的JS-只读文件
├── sdk # 长安链Web SDK
```

## 开发

```shell
# 安装包
$ npm install

# 构建打包插件
$ npm run watch

```

添加节点，test中提供测试节点数据，使用前可使用`telnet 192.168.1.108 16301`测试联通性

## 安装步骤-开发版

> 考虑到国内大多数受众，目前采用未封装版即开发版进行发布，用户需要下载插件压缩包，进行解压安装。

1. 下载插件Zip压缩包

2. 解压Zip压缩包

3. 打开Chrome浏览器，进入插件页面`chrome://extensions/`
   ![](./deploy/doc/screenshot1.png)
   ![](./deploy/doc/screenshot2.png)
4. 打开开发者模式，重启浏览器
   ![](./deploy/doc/screenshot3.png)

5. 加载插件文件夹`/dist`
   ![](./deploy/doc/screenshot4.png)
   ![](./deploy/doc/screenshot5.png)

   

## dApp接入

### 判断插件是否安装

> 根据hasExtension来确定是否安装插件

```shell
var hasExtension = false;
const extensionId='bmkmhpkgcbigmdepppdpdhlifcgoibph';
chrome.runtime.sendMessage(extensionId, { operation: "installCheck" },
    function (reply) {
        if (reply&&reply.data.version) {
          hasExtension = true;
        }
        else {
          hasExtension = false;
        }
    });
```

### 接收插件发送消息

> 具体logic可根据message消息体进行判断处理。message类型定义，查看`src/event-page.ts/ExtensionResponse`

```javascript
  window.addEventListener("message", function (event) {
    if (event.source != window)
      return;
    console.log("Page script received: " + event.data)
    console.log(event.data)
  }, false);
```

### 发送消息到插件

与判断插件是否安装方式一致，当前`支持安装合约/调用合约`，具体参数见`src/event-page.ts`

````
```shell
var hasExtension = false;
const extensionId='bmkmhpkgcbigmdepppdpdhlifcgoibph';
chrome.runtime.sendMessage(extensionId, { operation: "createUserContract", body:{}  },
    function (reply) {
     
    });
```
````



## 代理使用

由于当前技术限制，插件钱包为了正常使用，会需要借助代理服务，目前插件内置了一套代理服务，如果想要更换，可以自行启动部署一套代理服务。

代理服务部署如下

```shell

# 启动代理服务，Nginx推荐最新版本，最低版本要求1.14.0
$ docker run --name "smartplug-proxy" -p 9080:9080 -p 9081:9081 -d -v $(pwd)/deploy/nginx/conf.d/default.conf:/etc/nginx/nginx.conf:ro -v $(pwd)/deploy/nginx/log:/var/log/nginx -v $(pwd)/deploy/nginx/ssl:/var/www/ssl -v $(pwd)/deploy/nginx/njs:/etc/nginx/njs nginx
$ docker rm -f smartplug-proxy

# 挂载目录权限设置
$ chmod -R 777 nginx/
```

## 可行性介绍

1. 基于[NodeJS SDK](https://git.chainmaker.org.cn/chainmaker/sdk-nodejs) 版进行改造，封装为WebSDK
2. 对于GRPC的支持，相关包是`google-protobuf，grpc-web`
    - grpc-web为客户端提供协议支持
    - google-protobuf为JS版提供格式支持

## 相关文档

- 参考产品为[metamask](https://metamask.io/download.html)
- [原型设计](https://modao.cc/app/631f0aea6145369ab194517765cad7dbcaab873e)
- [UI-蓝狐设计](https://lanhuapp.com/web/?code=011PgE0005VGcN1GQ6100keQjy3PgE0h#/item/project/stage?tid=8224e230-c931-4c77-b70a-86d22936163b&pid=802b1b85-da5d-4c8e-8514-f3450658a357)
- https://grpc.io/
- https://tea-design.github.io/component
- https://github.com/nuysoft/Mock/wiki/Getting-Started
- https://reactrouter.com/docs/en/v6/getting-started
- [长安链NodeSDK](https://docs.chainmaker.org.cn/v2.0.0/html/dev/SDK.html#nodejs-sdk)
- https://github.com/kjur/jsrsasign

### 

## 常见问题

### 唯一确定一个事件一直收到的消息集

根据ExtensionResponse.eventId来确定。可以在发起安装合约/部署合约事件时记录事件ID，之后收到消息按照eventId来判断是否是该事件的回复信息。



### IDE下提示插件未安装
- 确定是否安装
- manifest.json文件下externally_connectable/matches增加站点IP地址链接，或者使用域名形式访问WEB
