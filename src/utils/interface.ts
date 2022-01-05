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
  /**
   * 是用户所属组织的组织证书
   */
  nodeTrustRootCrtFile?: string;
  /**
   * 节点私钥文件
   */
  nodeKeyFile?: string;
  /**
   * 节点证书文件
   */
  nodeCrtFile?: string;

  /**
   * @description 是否开启TLS
   */
  tlsEnable: boolean;
}

export interface ChainFile {
  filename: string;
  file: string;
}

export interface Account {
  /**
   * CA模式下，需要上传CA文件，私钥文件，当前只支持CA模式
   * 公钥账户模式下，需要上传私钥，
   */
  type: 'CA' | 'PRIVATE';
  /**
   * 账户名称，默认为userCrtFile文件名
   */
  name: string;
  // 用户私钥文件
  userKeyFile: string;
  // 用户证书文件
  userCrtFile: string;
}


export type ChainForm = Omit<Chain, 'nodeTrustRootCrtFile' | 'nodeKeyFile' | 'nodeCrtFile'> & {
  nodeTrustRootCrtFile: File;
  nodeKeyFile: File;
  nodeCrtFile: File;
};

export type AccountForm = Omit<Account, 'userKeyFile' | 'userCrtFile'> & {
  userKeyFile: File;
  userCrtFile: File;
  name: string;
};

/**
 * 用户合约
 */
export interface UserContract {
  /**
   * 合约名称
   */
  contractName: string;
  /**
   * 合约版本号
   */
  contractVersion: string;
  /**
   * 合约文件,网站接入需要传File类型，字符串类型作用为缓存文件ID
   */
  contractFile: File | string;

  runtimeType: string;

  /**
   * 合约参数
   */
  params: {
    [index: string]: string | number;
  };
}

export type InvokeUserContract = Pick<UserContract, 'contractName' | 'params'> & {
  method: string;
};

/**
 * 交易记录
 */
export interface TxLog {
  txId: string;
  chainId: Chain['chainId'];
  accountName: Account['name'];
  // 交易时间
  timestamp: number;
  code: number;
}



