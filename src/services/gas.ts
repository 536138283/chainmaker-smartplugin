/**
 * @Description: 查询gas余额
 * @param address: 查询账户的致信链地址
 * @return uint64: gas余额
 * @return error: 错误信息
 */
// GetBalance(address []byte) (uint64, error)

import { message } from 'tea-component';
import { Result } from '../../web-sdk/grpc-web/common/result_pb';

import { Account, InvokeUserContract, UserContract } from '../utils/interface';
import chainStorageUtils from '../utils/storage';
import { initChainSdkFromStorage } from '../utils/utils';
import { file2Uint8Array } from '../../web-sdk/glue';
// import { message } from 'tea-component';
// import { Result } from '../../web-sdk/grpc-web/common/result_pb';
// import { TransactionInfo } from '../../web-sdk/grpc-web/common/transaction_pb';
// import { ChainMakerTicket } from '../event-page';
// import { Account, Chain, InvokeUserContract } from '../utils/interface';
// import chainStorageUtils from '../utils/storage';
// import { sendMessageToContentScript } from '../utils/tools';
// import { initChainSdkFromStorage } from '../utils/utils';

export const getBalanceGas = async ({ account, chainId }: { account: Account; chainId: string }) => {
  // 查询余额
  // const queryContract = {
  //   params: {
  //     account: account.address, // selectedAccountId
  //     time: Math.round(Date.now() / 1000),
  //   },
  //   method: 'GetBalance',
  //   withSyncResult: true,
  // };
  const { chainClient } = await initChainSdkFromStorage(chainId, account);
  try {
    const result = (await chainClient.callSystemContract.gasAccountGas(account.address)) as Result.AsObject;
    const txResults = result.contractResult;
    const balanceOfResult = typeof txResults.result === 'string' ? atob(txResults.result) : txResults.result;
    if (result.code === 0) {
      return balanceOfResult as string;
    }
    throw new Error(`查询余额失败${balanceOfResult}`);
  } catch (e) {
    console.error(e);
    // message.error({
    //   content: '查询余额失败' + e.toString(),
    // });
  }
};
/* @description 上链
 */

export const queryForecastGas = async (
  chainId: string,
  account: Account,
  userContract: UserContract | InvokeUserContract,
  type: 'init' | 'invoke',
) => {
  try {
    if (type === 'init') {
      return await initContract(chainId, account, userContract as UserContract);
    }
    return await invokeContract(chainId, account, userContract as InvokeUserContract);
  } catch (e) {
    console.error(e);
    message.error({
      content: `发起上链查询失败${e.toString()}`,
    });
    return { gasUsed: 0 };
  }
};
/* @description 上链
 */

async function initContract(chainId: string, account: Account, userContract: UserContract) {
  const { chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
  const userContractFile = await chainStorageUtils.getUploadFile(userContract.contractFile);
  const result = (await chainClient.userContractMgr.createUserContract({
    ...userContract,
    contractName: userContract.contractName,
    contractVersion: userContract.contractVersion,
    contractFilePath: await file2Uint8Array(userContractFile),
    runtimeType: userContract.runtimeType,
    params: {
      ...userContract.params,
      // _GAS_LIMIT: balanceGas,
      _QUERY_CONTRACT: true,
    },
    userInfoList: [chainClient.userInfo],
  })) as Result.AsObject;
  // gas合约订阅单独执行，无论成败
  return result.contractResult;
}

async function invokeContract(chainId: string, account: Account, userContract: InvokeUserContract) {
  const { chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
  const result = (await chainClient.callUserContract.invokeUserContract({
    contractName: userContract.contractName,
    params: {
      ...userContract.params,
    },
    method: userContract.method,
    withSyncResult: true,
  })) as Result.AsObject;
  return result.contractResult;
}
// export async function queryForecastGas(
//   chainId: Chain['chainId'],
//   account: Account,
//   userContract: InvokeUserContract,
//   ticket: ChainMakerTicket,
// ) {
//   const { chain, chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
//   try {
//     const result = (await chainClient.callUserContract.queryContract({
//       contractName: userContract.contractName,
//       params: userContract.params,
//       method: userContract.method,
//       withSyncResult: true,
//       //  ...userContract,
//       //   contractName: userContract.contractName,
//       //   contractVersion: userContract.contractVersion,
//       //   contractFilePath: await file2Uint8Array(userContractFile),
//       //   runtimeType: userContract.runtimeType,
//       //   params: {
//       //     ...userContract.params,
//       //     gasLimit:userContract.limit?.gasLimit,
//       //   },
//       //   userInfoList: [chainClient.userInfo],
//       //   withSyncResult: true,
//     })) as Result.AsObject;

//     const txResults = result.contractResult;
//     const gasResult = typeof txResults.result === 'string' ? atob(txResults.result) : txResults.result;
//     if (result.code === 0) {
//       return gasResult;
//     }
//     throw new Error(`查询gas消耗失败${gasResult}`);
//   } catch (e) {
//     console.error(e);
//   }
// }

// export const isGasChain = (chain: Chain) => chain;

// 连接链的时候，从chainconfig里，获取

// # gas account config
// account_config:
// enable_gas: false

// 如果enable_gas是true，则样式如左侧，如果为false则样式为右侧。

// 如果enable_gas是true则默认订阅GAS合约，合约名称：ACCOUNT_MANAGER

// 其中获取GAS余额的方法如下：

// 方法名：GetBalance

// 入参：address

// gas 最大值：  推荐=>query预估+10%, 最小=>query预估, 最大=>余额

// code
// :
// 4
// contractEventList
// :
// []
// gasUsed
// :
// 99999
// message
// :
// "gas limit is not enough, [limit:99999]/[gasUsed:12598920]"
// result
// :
// ""
