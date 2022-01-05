import { Account, Chain, InvokeUserContract, UserContract } from './interface';
import storageUtils from './storage';
import * as Sdk from '../../web-sdk';
import { file2Txt, file2Uint8Array } from '../../web-sdk/glue';

/**
 * @description 代理服务地址
 */
export function pick<T, K extends keyof T>(obj: T, paths: K[] = []): Pick<T, K> {
  return paths.reduce((res: any, k) => {
    if (k in obj) {
      res[k] = obj[k];
    }
    return res;
  }, {});
}

export function omit<T, K extends keyof T>(obj: T, paths: K[] = []): Exclude<T, K> {
  return paths.reduce(
    (res: any, k) => {
      if (k in res) {
        delete res[k];
      }
      return res;
    },
    { ...obj },
  );
}

/**
 * @description 发起创建合约
 */
export async function createContract(chainId: Chain['chainId'],
  account: Account,
  userContract: UserContract) {
  let chain = await storageUtils.getChain(chainId);
  debugger;
  const [userKeyFile, userCrtFile,
    nodeTrustRootCrtFile,
    userContractFile,
  ] = await storageUtils.getUploadFiles([
    account.userKeyFile,
    account.userCrtFile,
    chain.nodeTrustRootCrtFile,
    userContract.contractFile as string,
  ]);

  console.log('Class: createContract, Function: createContract, Line 48, Param: userContract.contractFile', userContract.contractFile);

  console.log('Class: createContract, Function: createContract, Line 48, Param: userContractFile', userContractFile);


  const chainClient = new Sdk.default.Sdk(
    chain.chainId,
    chain.orgId,
    await file2Txt(userKeyFile),
    await file2Uint8Array(userCrtFile),
    [
      {
        nodeAddr: chain.nodeIp,
        tlsEnable: chain.tlsEnable,
        // options: {
        //   pem: await file2Uint8Array(nodeTrustRootCrtFile),
        //   clientKey: await file2Uint8Array(nodeKeyFile),
        //   clientCert: await file2Uint8Array(nodeCrtFile),
        //   hostName: 'chainmaker.org',
        // },
      },
    ],
    30000,
  );
  const result = await chainClient.userContractMgr.createUserContract({
    ...userContract,
    contractName: userContract.contractName,
    contractVersion: userContract.contractVersion,
    contractFilePath: await file2Uint8Array(userContractFile),
    runtimeType: userContract.runtimeType,
    params: userContract.params,
    userInfoList: [chainClient.userInfo],
    withSyncResult: true,
  }) as {
    code: number;
    contractResult: {
      transaction: {
        payload: {
          timestamp: number;
        }
      }
    };
    txId: string;
  };
  await storageUtils.addTxLog({
    txId: result.txId,
    chainId: chain.chainId,
    accountName: account.name,
    timestamp: result.contractResult.transaction.payload.timestamp,
    code: result.code,
  });
}

/**
 * @description 上链
 */
export async function invokeContract(chainId: Chain['chainId'],
  account: Account,
  userContract: InvokeUserContract) {
  let chain = await storageUtils.getChain(chainId);
  const [userKeyFile, userCrtFile, nodeTrustRootCrtFile, nodeKeyFile,
    nodeCrtFile,
  ] = await storageUtils.getUploadFiles([
    account.userKeyFile,
    account.userCrtFile,
    chain.nodeTrustRootCrtFile,
    chain.nodeKeyFile,
    chain.nodeCrtFile,
  ]);
  const chainClient = new Sdk.default.Sdk(
    chain.chainId,
    chain.orgId,
    await file2Txt(userKeyFile),
    await file2Uint8Array(userCrtFile),
    [
      {
        nodeAddr: chain.nodeIp,
        tlsEnable: chain.tlsEnable,
        // options: {
        //   pem: await file2Uint8Array(nodeTrustRootCrtFile),
        //   clientKey: await file2Uint8Array(nodeKeyFile),
        //   clientCert: await file2Uint8Array(nodeCrtFile),
        //   hostName: 'chainmaker.org',
        // },
      },
    ],
    30000,
  );

  const result = await chainClient.callUserContract.invokeUserContract({
    contractName: userContract.contractName,
    params: userContract.params,
    method: userContract.method,
    withSyncResult: true,
  });
  await storageUtils.addTxLog({
    txId: result.txId,
    chainId: chain.chainId,
    accountName: account.name,
    timestamp: result.contractResult.transaction.payload.timestamp,
    code: result.code,
  });
}
