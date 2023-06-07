import { Result } from '../../web-sdk/grpc-web/common/result_pb';
import { base64decode, formatDate, initChainSdkFromStorage } from '../utils/utils';

const IDENTITY_LEVEL_MAP = {
  0: '未认证',
  1: '官方实名认证',
  2: '官方企业认证',
  3: '应用方个人实名认证',
};
export enum IdentityLevel {
  UN_AUTH,
  OFFICIAL_AUTH,
  OFFICIAL_COMPANY_AUTH,
  PERSON_AUTH,
}
export interface Evidence {
  // Id 业务流水号必填
  Id: string;
  // Hash 哈希值必填
  Hash: string;
  // TxId 存证时交易ID
  TxId: string;
  // BlockHeight 存证时区块高度
  BlockHeight: number;
  // Timestamp 存证时区块时间
  Timestamp: string;
  // Metadata 可选，其他信息；具体参考下方 Metadata 对象。
  Metadata: string;
}

export interface EvidenceMetadata {
  // HashType 哈希的类型，文字、文件、视频、音频等
  HashType: string;
  // HashAlgorithm 哈希算法，sha256、sm3等
  HashAlgorithm: string;
  // Username 存证人，用于标注存证的身份
  Username: string;
  // Timestamp 可信存证时间
  Timestamp: string;
  // ProveTimestamp 可信存证时间证明
  ProveTimestamp: string;
  // 存证内容
  Content: string;
  // 其他自定义扩展字段
  // ...
}

export async function findEviByHash({ account, chainId, contractName, eviHash }) {
  const { chainClient } = await initChainSdkFromStorage(chainId, account);
  const queryMetaData = {
    contractName,
    params: {
      hash: eviHash, // selectedAccountId
      time: Math.round(Date.now() / 1000),
    },
    method: 'FindByHash',
    withSyncResult: true,
  };
  try {
    const queryResult = (await chainClient.callUserContract.queryContract(queryMetaData)) as Result.AsObject;
    const contractResults = queryResult.contractResult;
    const eviResult = JSON.parse(base64decode(String(contractResults.result)));
    return eviResult;
    // const metaData = JSON.parse(base64decode(String(identityResult.metadata)));
    // const results: IdentityData = {
    //   level: identityResult.level,
    //   text: IDENTITY_LEVEL_MAP[identityResult.level],
    //   orgId: metaData.orgId,
    //   time: formatDate(new Date(metaData.timestamp * 1000), 'YYYY-MM-DD HH:mm:ss'),
    // };
    // return results;
  } catch (error) {
    // 不弹窗提示，视图层兼容展示
    console.error(error);
    return null;
  }
}
