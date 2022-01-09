import { Account, Chain, InvokeUserContract, UserContract } from './interface';
import storageUtils from './storage';
import * as Sdk from '../../web-sdk';
import { file2Txt, file2Uint8Array } from '../../web-sdk/glue';
import { ExtensionResponse } from '../event-page';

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
 * @description 初始化SDK Client
 */
async function initChainClient(chainId: string, account: Account) {
  let chain = await storageUtils.getChain(chainId);
  const [userSignKeyFile, userSignCrtFile,
    userTLSKeyFile,
    userTLSCrtFile,
    userContractFile,
  ] = await storageUtils.getUploadFiles([
    account.userSignKeyFile,
    account.userSignCrtFile,
    chain.userTLSKeyFile,
    chain.userTLSCrtFile,
  ]);
  const chainClient = new Sdk.default.Sdk(
    chain.chainId,
    chain.orgId,
    await file2Txt(userSignKeyFile),
    await file2Uint8Array(userSignCrtFile),
    [
      {
        nodeAddr: chain.nodeIp,
        tlsEnable: chain.tlsEnable,
        ...(
          chain.tlsEnable ? {
            // TLS的需要代理服务处理证书问题，因此需要传文件名参
            certFileName: userTLSKeyFile.name,
            certKeyFileName: userTLSCrtFile.name,
          } : {}
        ),
      },
    ],
    30000,
    chain.accountMode,
  );
  return { chain, userContractFile, chainClient };
}

/**
 * @description 发起创建合约
 */
export async function createContract(chainId: Chain['chainId'],
  account: Account,
  userContract: UserContract) {
  let { chain, chainClient } = await initChainClient(chainId, account);
  const userContractFile = await storageUtils.getUploadFiles([userContract.contractFile]);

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
  sendMessageToContentScript({
    operation: 'createUserContract',
    data: {
      status: 'ok',
      timestamp: result.contractResult.transaction.payload.timestamp,
    },
  });
}

/**
 * @description 上链
 */
export async function invokeContract(chainId: Chain['chainId'],
  account: Account,
  userContract: InvokeUserContract) {
  let { chain, chainClient } = await initChainClient(chainId, account);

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
  sendMessageToContentScript({
    operation: 'invokeUserContract',
    data: {
      status: 'ok',
      timestamp: result.contractResult.transaction.payload.timestamp,
    },
  });
}

export const accountModeOptions = [
  {
    text: 'PermissionedWithCert',
    value: 'PermissionedWithCert',
  },
  {
    text: 'PermissionedWithKey',
    value: 'PermissionedWithKey',
  },
  {
    text: 'Public',
    value: 'Public',
  },
];

/**
 * 发布消息到网页的contentScript
 * @see https://developer.chrome.com/docs/extensions/reference/tabs/#method-sendMessage
 */
export function sendMessageToContentScript(message: ExtensionResponse) {
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    chrome.tabs.sendMessage(tabs[0].id, message);
  });
}
