/**
 * 区块链网络
 */
export interface Chain {
  // 区块链网络名称
  chainName: string;
  // 区块链ID
  chainId: string;
  // 组织ID
  orgId: string;

  // 节点IP包含端口信息
  nodeIp: string;
  nodeTrustRootCrtFile: string;
  // 节点私钥文件
  nodeKeyFile: string;
  // 节点证书文件
  nodeCrtFile: string;
  nodeTlsHostName: string;
}

export interface ChainFile {
  filename: string;
  file: string;
}

export interface Account {
  type: 'CA' | 'PRIVATE';
  // 用户私钥文件
  userKeyFile: string;
  // 用户证书文件
  userCrtFile: string;
}
