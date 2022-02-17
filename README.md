> ChainMaker钱包插件，插件支持的是底链V2.1版本即是2.x以上

[TOC]

## 项目介绍

ChainMaker SmartPlugin

```
├── chainmaker-pb-files # 数据格式PB源文件-只读文件
├── grpc-web # PB文件生成的JS-只读文件
├── sdk # 长安链Web SDK
```

## 开发

```shell
# 安装包
$ npm install

# 开发构建
$ npm run watch

# 打包
$ npm run build

```

添加节点，test中提供测试节点数据，使用前可使用`telnet 192.168.1.108 16301`测试联通性


## 可行性介绍

1. 基于[NodeJS SDK](https://git.chainmaker.org.cn/chainmaker/sdk-nodejs) 版进行改造，封装为WebSDK
2. 对于GRPC的支持，相关包是`google-protobuf，grpc-web`
    - grpc-web为客户端提供协议支持
    - google-protobuf为JS版提供格式支持

## 使用手册

见[HANDBOOK.md](./HANDBOOK.md)
