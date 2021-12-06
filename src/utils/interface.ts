export interface Chain {
  // 区块链网络名称
  chainName: string;
  // 区块链ID
  chainId: string;
  // 组织ID
  orgId: string;
  // 用户私钥文件
  userKeyFile: File;
  // 用户证书文件
  userCrtFile: File;

  // 节点IP包含端口信息
  nodeIp: string;
  nodeTrustRootCrtFile: File;
  // 节点私钥文件
  nodeKeyFile: File;
  // 节点证书文件
  nodeCrtFile: File;
  nodeTlsHostName: string;
}
