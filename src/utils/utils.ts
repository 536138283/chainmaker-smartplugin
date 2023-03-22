/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import moment from 'moment';
import { Account, AccountForm, Chain, InvokeUserContract, TxLog, UserContract } from './interface';
import chainStorageUtils, { ContractNFTItem, contractStoreUtils, ContractTxItem, settingStoreUtils, SubscribeContractItem } from './storage';
import * as Sdk from '../../web-sdk';
import { file2Txt, file2Uint8Array } from '../../web-sdk/glue';
import { ChainMakerTicket, ExtensionResponse } from '../event-page';
import { message } from 'tea-component';
import { TransactionInfo } from '../../web-sdk/grpc-web/common/transaction_pb';

import { X509, KJUR, hex2b64 } from 'jsrsasign';
import { Result } from '../../web-sdk/grpc-web/common/result_pb';
import { getNowSeconds, sendMessageToContentScript } from './tools';
import { expiredProxyServerURL, expiredProxyServerURL2 } from '../config/chain';

interface ContractInfo {
  method?: string;
  params?: Record<string, any>
  contractName?: string;
}
interface TXRequestBaseParams {
  chainId: string;
  account: Account,
  contractInfo?: ContractInfo
}
/**
 * @description 代理服务地址
 */
export function pick<T extends Object, K extends keyof T>(obj: T, paths: K[] = []): Pick<T, K> {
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

export async function initChainSdk(chain: Chain, account: {
  userSignKeyFile?: File,
  userSignCrtFile?: File,
  userPublicKeyFile?: File,
  orgId?: string
} = {}, options: { timeout?: number } = {}) {
  let setting = await chainStorageUtils.getSetting();
  return new Sdk.default.Sdk(
    chain.chainId,
    account.orgId,
    //TODO: 如果本身就是text则不转换
    await file2Txt(account.userSignKeyFile),
    account.userSignCrtFile ? await file2Uint8Array(account.userSignCrtFile) : null,
    [
      {
        nodeAddr: chain.nodeIp,
        tlsEnable: chain.tlsEnable,
        httpSupport: chain.httpSupport,
        ...(
          chain.tlsEnable ? {
            // TLS的需要代理服务处理证书问题，因此需要传文件名参
            certFileName: chain.userTLSCrtFile,
            certKeyFileName: chain.userTLSKeyFile,
            nodeCrtFileName: chain.nodeTLSCrtFile,
            options: {
              hostName: chain.hostName || 'chainmaker.org',
            },
          } : {}
        ),
      },
    ],
    options.timeout || 5 * 60 * 1000, // 5min
    chain.accountMode,
    {
      ...pick(setting, ['proxyHostname', 'proxyHostnameTls']),
      //TODO: 如果本身就是text则不转换
      userPublicKeyFile: account.userPublicKeyFile ? await file2Txt(account.userPublicKeyFile) : null,
    },
  );
}


/**
 * @description 初始化SDK Client
 */
export async function initChainSdkFromStorage(chainId: string, account: Account, options = {}) {
  let chain = await chainStorageUtils.getChain(chainId);
  const [userSignKeyFile, userSignCrtFile, userPublicKeyFile,
  ] = await chainStorageUtils.getUploadFiles([
    account.userSignKeyFile,
    account.userSignCrtFile,
    account.userPublicKeyFile,
  ]);
  const chainClient = await initChainSdk(chain, {
    userSignKeyFile,
    userSignCrtFile,
    userPublicKeyFile,
    orgId: account.orgId,
  }, options);
  return { chain, chainClient };
}


export async function getChainConfig(chain: Chain, account: Parameters<typeof initChainSdk>[1] = {}): Promise<{ version: string }> {
  const chainClient = await initChainSdk(chain, {
    userSignKeyFile: account.userSignKeyFile,
    userSignCrtFile: account.userSignCrtFile,
    userPublicKeyFile: account.userPublicKeyFile,
    orgId: account.orgId,
  });
  const chainConfig = await chainClient.chainConfig.getChainConfig();
  return chainConfig;
}

/**
 * 初始化官方测试链
 */
export async function initOfficialChainConfig(): Promise<Chain[]> {
  const chainConfig: { version: string } = await getChainConfig(officialChainConfig[0]);
  return chainStorageUtils.addChain({
    ...officialChainConfig[0],
    version: chainConfig.version,
  });
}

export async function preCheckForSignature(chain: Chain) {
  if (chain.tlsEnable && chain.proxyURL && chain.proxyURL !== (await chainStorageUtils.getSetting()).proxyHostnameTls) {
    message.error({
      content: '添加该网络时使用的代理与当前代理地址TLS不一致，请重新添加该网络',
    });
    return false;
  }
  return true;
}

/**
 * @description 发起创建合约
 */
export async function createContract(chainId: Chain['chainId'],
  account: Account,
  userContract: UserContract, ticket: ChainMakerTicket) {
  sendMessageToContentScript({
    operation: 'createUserContract',
    ticket,
    data: {
      status: 'info',
      timestamp: getNowSeconds(),
      detail: '正在发起创建合约',
    },
  });
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
  const userContractFile = await chainStorageUtils.getUploadFile(userContract.contractFile);


  try {
    const result = await chainClient.userContractMgr.createUserContract({
      ...userContract,
      contractName: userContract.contractName,
      contractVersion: userContract.contractVersion,
      contractFilePath: await file2Uint8Array(userContractFile),
      runtimeType: userContract.runtimeType,
      params: userContract.params,
      userInfoList: [chainClient.userInfo],
      withSyncResult: true,
    }) as { contractResult: TransactionInfo.AsObject, txId:string  };
    if (typeof result.contractResult === "string") {
      //超时
      return await chainStorageUtils.addTxLog({
        txId: result.txId,
        chainId: chain.chainId,
        accountName: account.name,
        timestamp: Date.now() / 1000,
        code: 0,
        accountId: account.address,
        contractName: userContract.contractName,
        params: userContract.params,
        method: "create",
        status: "pending"
      });
    }
    const contractResult = result.contractResult.transaction.result.contractResult;
    const code = contractResult.code;

    await chainStorageUtils.addTxLog({
      txId: result.contractResult.transaction.payload.txId,
      chainId: chain.chainId,
      accountName: account.name,
      timestamp: result.contractResult.blockTimestamp,
      code,
      accountId: account.address,
      status: "done"
    });
    sendMessageToContentScript({
      operation: 'createUserContract',
      data: {
        status: code === 0 ? 'done' : 'error',
        timestamp: result.contractResult.blockTimestamp,
        detail: contractResult.message,
        chainNodeResult: result.contractResult.transaction.result,
      },
      ticket: ticket,
    });
  } catch (e) {
    console.error(e);
    message.error({
      content: '创建合约失败' + e.toString(),
    });
    sendMessageToContentScript({
      operation: 'createUserContract',
      data: {
        status: 'error',
        detail: JSON.stringify(e),
      },
      ticket: ticket,
    });
    throw new Error(e);
  }
}
export async function queryNFTNewestTxs({ chainId, account, contractName, tokenId }) {
  const accountId = account.address
  const queryTxs = {
    "contractName": contractName, //erc721test
    "params": {
      "tokenId": tokenId, // selectedAccountId
      "time": Math.round(Date.now() / 1000)
    },
    "method": "tokenLatestTxInfo",
    "withSyncResult": true
  }
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account);
  try {
    const result = await chainClient.callUserContract.queryContract(queryTxs)  as Result.AsObject;
    const txResults = result.contractResult
    if (result.code !== 0) throw new Error("获取nft最新交易数据失败：,txResults:"+txResults.result);
    const tsxInfo = atob(String(txResults.result))
    return JSON.parse(tsxInfo)
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '查询nft交易记录失败' + e.toString(),
    // });
  }

}

//chainId: Chain['chainId'],
// account: Account,
// userContract: InvokeUserContract,
export async function queryNFTList({ chainId, account, contractName }) {
  // 查询tokens
  const accountId = account.address
  const queryTokens = {
    "contractName": contractName, //erc721test
    "params": {
      "account": accountId, // selectedAccountId
      "time": Math.round(Date.now() / 1000)
    },
    "method": "accountTokens",
    "withSyncResult": true
  }
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account);
  try {
    const result = await chainClient.callUserContract.queryContract(queryTokens) as Result.AsObject;
    const txResults = result.contractResult
    if (result.code !== 0) throw new Error("查询nft失败,txResults:"+txResults.result)
    const accountTokensResult = atob(String(txResults.result))

    const tokens = JSON.parse(accountTokensResult).Tokens
    const NFTList = []
    // 获取tokens metaData
    const historyNFTList = await contractStoreUtils.getContractNFT({ chainId, accountId, contractName })
    historyNFTList.forEach((ele) => {
      const index = tokens.indexOf(ele.tokenId)
      if (index !== -1) {
        // 提取有效metaData
        NFTList.push(ele);
        tokens.splice(index, 1);
      }
    })
    // // 获取更新nfg数据
    if (tokens.length) {
      const taskList = []
      for (let i = 0; i < tokens.length; i++) {
        taskList.push(getNFTMetadata({ account, chainId, contractName, tokenId: tokens[i] }))
      }
      const taskListRes = await Promise.all(taskList)
      taskListRes.forEach((ele) => {
        if (ele) {
          NFTList.push(ele)
        }
      })
    }
    contractStoreUtils.setContractNFT({ chainId, accountId, contractName, NFTList })
    return NFTList
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '查询nft列表失败:' + e.toString(),
    // });
  }
}

export async function getNFTMetadata({ tokenId, contractName, account, chainId }) {

  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account);
  const queryMetaData = {
    "contractName": contractName, //erc721
    "params": {
      "tokenId": tokenId, // selectedAccountId
      "time": Math.round(Date.now() / 1000)
    },
    "method": "tokenMetadata",
    "withSyncResult": true
  }
  try {
    const metaResult = await chainClient.callUserContract.queryContract(queryMetaData) as Result.AsObject;
    const metaTxResults = metaResult.contractResult
    if (!metaTxResults.result) {
      return await getNFTTokenURI({tokenId, contractName, account, chainId })
    }
    const metaDataResult = base64decode(String(metaTxResults.result))
    const metaData = JSON.parse(metaDataResult) as ContractNFTItem
    metaData.tokenId = tokenId
    return metaData
  } catch (error) {
    console.error(error)
    //tokenURI
    // message.error({
    //   content: '查询nft metadata失败' + error.toString(),
    // });
  }


}

export async function getNFTTokenURI({ tokenId, contractName, account, chainId }) {

  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account);
  const queryMetaData = {
    "contractName": contractName, //erc721
    "params": {
      "tokenId": tokenId, // selectedAccountId
      "time": Math.round(Date.now() / 1000)
    },
    "method": "tokenURI",
    "withSyncResult": true
  }
  try {
    const metaResult = await chainClient.callUserContract.queryContract(queryMetaData) as Result.AsObject;
    const metaTxResults = metaResult.contractResult
    const tokenURI = base64decode(String(metaTxResults.result))
    if (!tokenURI) return 
    const metadata:ContractNFTItem = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('get', tokenURI, true);
        xhr.setRequestHeader('content-type', 'application/json');
        xhr.send();
        xhr.onload = function () {
          if (xhr.status === 200) {
              resolve((JSON.parse(xhr.responseText)));
          } else {
              reject(new Error("xhr request failed,status:"+xhr.status));
          }
        };
    });
    metadata.tokenId = tokenId
    return metadata
  } catch (error) {
    console.error(error)
    //tokenURI
    // message.error({
    //   content: '查询nft metadata失败' + error.toString(),
    // });
  }


}


export async function balanceOf({ contractName, account, chainId }) {
  // 查询余额
  const ticket = String(Date.now())
  const queryContract = {
    "contractName": contractName,
    "params": {
      "account": account.address, //selectedAccountId
      "time": Math.round(Date.now() / 1000)
    },
    "method": "balanceOf",
    withSyncResult: true,
  }
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account);
  try {
    const result = await chainClient.callUserContract.queryContract(queryContract) as Result.AsObject;
    const txResults = result.contractResult
    const balanceOfResult = typeof txResults.result === "string" ? atob(txResults.result) : txResults.result;
    if (result.code === 0) {
      return balanceOfResult
    } else {
      throw new Error("查询余额失败" + balanceOfResult)
    }
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '查询余额失败' + e.toString(),
    // });
  }
}

export async function symbol({ contractName, account, chainId }) {
  // 查询余额
  const ticket = String(Date.now())
  const queryContract = {
    "contractName": contractName,
    "params": {
      "time": Math.round(Date.now() / 1000)
    },
    "method": "symbol",
    withSyncResult: true,
  }
  
  let { chainClient } = await initChainSdkFromStorage(chainId, account);
  try {
    const result = await chainClient.callUserContract.queryContract(queryContract) as Result.AsObject;
    const txResults = result.contractResult
    const symbolResult = typeof txResults.result === "string" ? atob(txResults.result) : txResults.result;
    if (result.code === 0) {
      return symbolResult
    } else {
      throw new Error("查询失败" + symbolResult)
    }
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '查询失败' + e.toString(),
    // });
  }
}

export async function  addSubscibeTxs({ chainId, account, contractInfo, contractResult }) {
  const { contractName, params, method } = contractInfo;
  const accountId = account.address
  let subList = await contractStoreUtils.getSubscribe(chainId, contractName)
  let methodName = method === "invoke_contract" ? params.method : method
  
  const { contractType } = subList[0] || {}
  let txInfo: ContractTxItem = {
    txId: contractResult.transaction.payload.txId,
    method: methodName,
    timestamp: contractResult.blockTimestamp,
    height: contractResult.blockHeight,
    contractType,
  }
  switch (contractType) {
    case "FT":
      // 只记录转账类型的交易
      if (methodName === "transfer" || methodName === "transferFrom" || methodName === "mint") {
         
        Object.assign(txInfo, {
          from: methodName === "transferFrom" ? String(params.owner) || String(params.from) : accountId,
          to: String(params.to) || params.account,
          amount: String(params.amount),
        })
        if(methodName === "mint"){
          delete txInfo.from
        }
        
      } else {
        txInfo = null
      }

      break;
    // nft 不通过直上链交易存储
    // case "NFT":
    //   Object.assign(txInfo,{
    //     from: method === "transferFrom" ? String(params.owner) : accountId,
    //     to: String(params.to),
    //   })
    //   break;
    case "OTHER":
      Object.assign(txInfo, {
        operator: accountId,
      })
      break;
    default:
      txInfo = null
  }
  if (txInfo) {
    await contractStoreUtils.addContractTxs({ chainId, contractName, txList: [txInfo] })
  }
}

export async function getSyncLogResult({ chainId, account, log }: TXRequestBaseParams & { log: TxLog }) {
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 20000 });
  try {
    const { txId, contractName, params = {}, method } = log
    // const  tx = await this.getTxByTxId(txId);
    // if (tx && tx.transaction && tx.transaction.result && tx.transaction.result.contractResult) {
    
    // }
    const result = await chainClient.callSystemContract.getTxByTxId(txId) as TransactionInfo.AsObject
    
    if (!result?.transaction?.result?.contractResult) {
      throw new Error("数据同步失败")
    }
    // if (typeof result === "string") {
    //   //超时
    //   throw new Error("timeout")
    // }
    const contractResult = result.transaction.result.contractResult;
    const code = contractResult.code;
    if (code === 0) {
      // 计入订阅
      if (method && method !== "create") {
        addSubscibeTxs({
          chainId, account, contractInfo: {
            contractName, params, method
          }, contractResult: result
        })
      }
    }
    return contractResult
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '同步交易状态失败' + e.toString(),
    // });

    throw new Error(e);
  }
}

/**
 * @description 上链
 */
export async function invokeContract(chainId: Chain['chainId'],
  account: Account,
  userContract: InvokeUserContract,
  ticket: ChainMakerTicket,
) {
  let { chain, chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
  try {
    const result = await chainClient.callUserContract.invokeUserContract({
      contractName: userContract.contractName,
      params: userContract.params,
      method: userContract.method,
      withSyncResult: true,
    }) as { contractResult: TransactionInfo.AsObject, txId:string };

    if (typeof result.contractResult === "string") {
      //超时
      return await chainStorageUtils.addTxLog({
        txId: result.txId,
        chainId: chain.chainId,
        accountName: account.name,
        timestamp: Date.now() / 1000,
        code: 0,
        accountId: account.address,
        contractName: userContract.contractName,
        params: userContract.params,
        method:  userContract.method === "invoke_contract" ? String(userContract.params.method) :  userContract.method,
        status: "pending"
      });
    }

    const contractResult = result.contractResult.transaction.result.contractResult;
    const code = contractResult.code;
    await chainStorageUtils.addTxLog({
      txId: result.contractResult.transaction.payload.txId,
      chainId: chain.chainId,
      accountName: account.name,
      timestamp: result.contractResult.blockTimestamp,
      code,
      accountId: account.address,
      status: "done"
    });
    sendMessageToContentScript({
      operation: 'invokeUserContract',
      data: {
        status: code === 0 ? 'done' : 'error',
        timestamp: result.contractResult.blockTimestamp,
        detail: contractResult.message,
        chainNodeResult: result.contractResult.transaction.result,
      },
      ticket,
    });
    if (code === 0) {
      // 计入订阅
      addSubscibeTxs({
        chainId,
        account,
        contractInfo: userContract,
        contractResult: result.contractResult
      })
    }


    return contractResult
  } catch (e) {
    console.error(e);
    message.error({
      content: '发起上链失败' + e.toString(),
    });
    sendMessageToContentScript({
      operation: 'invokeUserContract',
      data: {
        status: 'error',
        detail: JSON.stringify(e),
      },
      ticket,
    });
    throw new Error(e);
  }
}


/**
 * @description
 * 目前不支持公钥模式
 */
export const accountModeOptions = [
  {
    text: 'PermissionedWithCert',
    value: 'permissionedWithCert',
  },
  {
    text: 'Public',
    value: 'public',
  },
];

export const protocolOptions = [
  {
    value:"GRPC",
    text:'gRPC'
  },
  {
    value:"HTTP",
    text:'HTTP'
  }
]
export function uploadCerts(userTLSKeyFile: File, userTLSCrtFile: File) {
  return new Promise<{ crtFileName: string; keyFileName: string; }>(async (resolve, reject) => {
    const setting = await chainStorageUtils.getSetting();
    const xhr = new XMLHttpRequest();
    xhr.open('post', `${setting.proxyHostnameTls}/upload-cert`, true);
    xhr.setRequestHeader('content-type', 'application/json');
    xhr.send(JSON.stringify({
      crtFile: await file2Txt(userTLSCrtFile),
      keyFile: await file2Txt(userTLSKeyFile),
    }));
    xhr.onload = function () {
      if (xhr.status === 200) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject();
      }
    };
  });
}



export function deleteUpstreamCerts(crtFileName: string, keyFileName: string, nodeCrtFileName: string) {
  return new Promise<void>(async (resolve, reject) => {
    const setting = await chainStorageUtils.getSetting();
    const xhr = new XMLHttpRequest();
    xhr.open('delete', `${setting.proxyHostnameTls}/upload-cert`, true);
    xhr.setRequestHeader('content-type', 'application/json');
    xhr.send(JSON.stringify({
      crtFileName,
      keyFileName,
      nodeCrtFileName,
    }));
    xhr.onload = function () {
      if (xhr.status === 200) {
        resolve();
      } else {
        reject();
      }
    };
  });
}

export function formatDate(date, template = 'MM-DD HH:mm:ss') {
  return moment(date).format(template);
}

export async function readNameFromCert(certFile: File) {
  if (!certFile) {
    return null;
  }
  try {
    const certStr = await file2Txt(certFile);
    const x = new X509(certStr);
    return x.getSubjectString().match(/(?<=CN=).+$/)?.[0];
  } catch (e) {
    console.error(e);
    return null;
  }
}

export const DEFAULT_HOSTNAME = 'chainmaker.org';
export const DEFAULT_BROWSER_LINK = 'https://explorer-testnet.chainmaker.org.cn/';
export const DEFAULT_BROWSER_LINK_PREFIX = 'chainmaker_testnet_chain/transaction/';
/**
 * 官方内置链,ChainId需保持一致
 */

// node1.chainmaker.org.cn 152.136.217.46 
// node2.chainmaker.org.cn 49.232.86.161
// node3.chainmaker.org.cn 82.157.120.56
// node4.chainmaker.org.cn 152.136.210.129
export const officialChainConfig: Chain[] = [
  {
    accountMode: 'permissionedWithCert',
    chainId: 'chainmaker_testnet_chain',
    chainName: '长安链开放测试网络',
    hostName: DEFAULT_HOSTNAME,
    nodeIp: '152.136.217.46:12302',
    nodeTLSCrtFile: null,
    tlsEnable: true,
    userTLSCrtFile: '_official_chain_tls.crt',
    userTLSKeyFile: '_official_chain_tls.key',
    /**
     * 官方链版本信息会在添加用户时进行确定
     */
    version: null,
    proxyURL: CHAIN_MAKER.proxyServerURL2,
    browserLink: DEFAULT_BROWSER_LINK,
  },
  {
    accountMode: 'permissionedWithCert',
    chainId: 'chainmaker_testnet_chain',
    chainName: '长安链开放测试网络',
    hostName: DEFAULT_HOSTNAME,
    nodeIp: '49.232.86.161:12302',
    nodeTLSCrtFile: null,
    tlsEnable: true,
    userTLSCrtFile: '_official_chain_tls.crt',
    userTLSKeyFile: '_official_chain_tls.key',
    version: null,
    proxyURL: CHAIN_MAKER.proxyServerURL2,
    browserLink: DEFAULT_BROWSER_LINK,
  },
  {
    accountMode: 'permissionedWithCert',
    chainId: 'chainmaker_testnet_chain',
    chainName: '长安链开放测试网络',
    hostName: DEFAULT_HOSTNAME,
    nodeIp: '82.157.120.56:12302',
    nodeTLSCrtFile: null,
    tlsEnable: true,
    userTLSCrtFile: '_official_chain_tls.crt',
    userTLSKeyFile: '_official_chain_tls.key',
    version: null,
    proxyURL: CHAIN_MAKER.proxyServerURL2,
    browserLink: DEFAULT_BROWSER_LINK,
  },
  {
    accountMode: 'permissionedWithCert',
    chainId: 'chainmaker_testnet_chain',
    chainName: '长安链开放测试网络',
    hostName: DEFAULT_HOSTNAME,
    nodeIp: '152.136.210.129:12302',
    nodeTLSCrtFile: null,
    tlsEnable: true,
    userTLSCrtFile: '_official_chain_tls.crt',
    userTLSKeyFile: '_official_chain_tls.key',
    version: null,
    proxyURL: CHAIN_MAKER.proxyServerURL2,
    browserLink: DEFAULT_BROWSER_LINK,
  },
];

export async function retryOfficialChain(values: AccountForm) {
  let chainConfig = null;
  let okChain: Chain;
  for (const officialChain of officialChainConfig) {
    try {
      chainConfig = await getChainConfig(officialChain, {
        userSignKeyFile: values.userSignKeyFile,
        userSignCrtFile: values.userSignCrtFile,
        orgId: values.orgId,
      });
      okChain = officialChain;
      break;
    } catch (e) {
      console.error(e);
    }
  }
  if (chainConfig !== null) {
    return await chainStorageUtils.updateChain(okChain.chainId, {
      ...okChain,
      version: chainConfig.version,
    });
  }
}

// 链未链接时，更新链信息
export async function updateChainConfig(
  chain:Chain, accountValues:AccountForm, lackTLS
){

    if(isOfficialChain(chain)){
      return await retryOfficialChain(accountValues)
    }
    let newChain
    const pluginSetting = await chainStorageUtils.getSetting()
    if(lackTLS){
      const { crtFileName, keyFileName } = await uploadCerts(accountValues.userTLSKeyFile, accountValues.userTLSCrtFile);
      newChain = {
        ...chain, 
        userTLSCrtFile:crtFileName, 
        userTLSKeyFile:keyFileName,
        proxyURL: pluginSetting.proxyHostnameTls
      }
    }else {
      newChain = {
        ...chain,
        proxyURL: chain.tlsEnable?pluginSetting.proxyHostnameTls:pluginSetting.proxyHostname
      }
    }
    const chainConfig: { version: string } = await getChainConfig(newChain, {
      userSignKeyFile: accountValues.userSignKeyFile,
      userSignCrtFile: accountValues.userSignCrtFile,
      userPublicKeyFile: accountValues.userPublicKeyFile,
      orgId: accountValues.orgId,
    });
    newChain.version = chainConfig.version;
    return await chainStorageUtils.updateChain(chain.chainId, newChain)
}

export const isOfficialChain = (chain: Chain) => {
  if (settingStoreUtils.getDebug()) {
    return false;
  }
  return officialChainConfig.some(item => item.chainId === chain.chainId);
};


export const isLackTLSChain = (chain: Chain) => {
  //chain.accountMode === 'permissionedWithCert' 
  return chain?.tlsEnable && !chain.httpSupport && (!chain.userTLSKeyFile || !chain.userTLSCrtFile)
};


const defaultOfficialChainNode = officialChainConfig[0]
const checkUpdateVersion = "1.3.0"
export const checkUpdateExpiredOfficialChainData = async ({chains,selectedChain}:{
  chains:Chain[];
  selectedChain:Chain
})=>{

  // 如果插件检测更新版本 与 当前保存的信息一致，则不检查更新
  const currentCheckUpdateVersion = await chainStorageUtils.getData("CHECK_UPDATE_VERSION") 
  console.debug("checkUpdateExpiredOfficialChainData",currentCheckUpdateVersion,checkUpdateVersion)
  if(currentCheckUpdateVersion===checkUpdateVersion){
    return  {
      correctChains:chains,
      correctSelectedChain:selectedChain
    }
  }

  const setting =  await chainStorageUtils.getSetting()
  // 如果有过期代理配置
  if(setting.proxyHostname === expiredProxyServerURL || setting.proxyHostnameTls === expiredProxyServerURL2){
    await chainStorageUtils.setSetting({
      ...setting,
      proxyHostname:CHAIN_MAKER.proxyServerURL,
      proxyHostnameTls: CHAIN_MAKER.proxyServerURL2
    })
  }
   // 如果有个过期测试链更新，
  let officialChain  = null
  let hasExpiredOfficialChain = false
  let correctSelectedChain = selectedChain
  const correctChains:Chain[] = chains.map(ele=>{
    // 目前测试链只有cert，项目未进行可扩展设计。 添加pk链时需要注意扩展
    if(isOfficialChain(ele)){
      officialChain = { ...ele}

      // 如果测试链代理地址为老地址，则更新
      hasExpiredOfficialChain = officialChain.proxyURL === expiredProxyServerURL2
      if(hasExpiredOfficialChain) {
        officialChain.proxyURL = CHAIN_MAKER.proxyServerURL2
      }

      // TODO: 待连节点更新后需要更新
      // 如果node不在onlien配置中=>过期，赋值[0]nodeIp
      // hasExpiredOfficialChain =  !officialChainConfig.some((config)=>config.nodeIp===ele.nodeIp)
      // if(hasExpiredOfficialChain) {
      //   officialChain.nodeIp = defaultOfficialChainNode.nodeIp
      //   officialChain.proxyURL = CHAIN_MAKER.proxyServerURL2
      // }
     
      return officialChain
    }
    return ele
  })
  
  if(hasExpiredOfficialChain) {
    // 更新链列表
    await chainStorageUtils.setChains(correctChains)
    // 如果选中链是测试链，更新选中链
    if(isOfficialChain(correctSelectedChain)) {
      correctSelectedChain = officialChain
      await chainStorageUtils.setSelectedChain(officialChain)
    }
  }
  chainStorageUtils.setData("CHECK_UPDATE_VERSION", checkUpdateVersion, false) 
  return { correctChains, correctSelectedChain }
}

/**
 * 文件名称后缀去掉
 * @param filename
 */
export const trimFileNameSuffix = (filename: string) => filename.match(/.+(?=\.\w+$)/)[0];

export async function getChainVersion(hostName) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('get', `${hostName}/v1/getversion`, true);
    xhr.send()
    xhr.onerror = (err) => {
      console.error("onerror", err)
      reject({ code: 0 })
    }
    xhr.onabort = (err) => {
      console.error("onabort", err)
    }
    xhr.onreadystatechange = () => {
    }
    xhr.onload = function () {
      if (xhr.status === 200) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject({ code: xhr.status });
      }
    };
  });
}
export const shortStr = (str: string, start = 12, end = 12) => {
  if (str.length > start + end) {
    return str.slice(0, start) + '......' + str.slice(0 - end);
  } else {
    return str;
  }
}

export const accountSign = async (account: Account, str: string) => {
  const userPrivateKeyFile = await chainStorageUtils.getUploadFile(account.userSignKeyFile);
  const privateKey = await file2Txt(userPrivateKeyFile);
  var sig = new KJUR.crypto.Signature({ "alg": "SHA1withRSA" });
  sig.init(privateKey);
  sig.updateString(str);
  return hex2b64(sig.sign());
}

const base64Chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('');
const base64decode = (str) => {
  try {
    const bc = str.replace(/=/g, '').split('');
    let c;
    let b;
    let bs = '';
    bc.forEach((item) => {
      c = '';
      for (let z = 0, l = base64Chars.length; z < l; z++) {
        if (item === base64Chars[z]) {
          c = z;
          break;
        }
      }
      if (c === '') {
        // throw new Error('编码有误');
        return str;
      }
      b = Number(c).toString(2);
      if (b.length < 6) {
        b = `00000${b}`.slice(-6);
      }
      bs += b;
    });
    const j = Math.floor(bs.length / 8);
    let i;
    let ha = '';
    let hb;
    for (i = 0; i < j; i++) {
      hb = parseInt(bs.slice(i * 8, i * 8 + 8), 2).toString(16);
      if (hb.length < 2) hb = `00${hb}`.slice(-2);
      ha += `%${hb}`;
    }
    return decodeURIComponent(ha);
  } catch (e) {
    return str;
  }
}

export const responseAccountInfo = (account, host?: string) => {
  return account.map(account => {
    if(account){
      const { color, address, isCurrent, authHosts } = account;
      return { color, address, isCurrent, isConnect: host ? authHosts?.includes(host) : false };
    }
    return account;
  });
}