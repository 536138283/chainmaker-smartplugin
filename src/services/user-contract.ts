/**
 * @Description: 查询gas余额
 * @param address: 查询账户的致信链地址
 * @return uint64: gas余额
 * @return error: 错误信息
 */
// GetBalance(address []byte) (uint64, error)

import { getNowSeconds, sendMessageToContentScript } from '@utils/tools';
import { Account, Chain, InvokeUserContract, UserContract } from '@utils/interface';
import { addSubscribeTxs, initChainSdkFromStorage } from '@utils/utils';
import { CallUserContractType, ChainMakerTicket, MessageInfoCode } from '@src/event-page';
import { message } from 'tea-component';
import chainStorageUtils from '@src/utils/storage';
import { TransactionInfo } from '@web-sdk/grpc-web/common/transaction_pb';
import { file2Uint8Array } from '@web-sdk/glue';
import { CONTRACT_TYPE } from '@src/config/contract';
import Sdk from '@web-sdk/sdk';

export const userContractTypeMap = {
  [CallUserContractType.createUserContract]: 'INIT_CONTRACT',
  [CallUserContractType.upgradeUserContract]: 'UPGRADE_CONTRACT',
  [CallUserContractType.invokeUserContract]: 'INVOKER_CONTRACT"',
};

export const disableSubscribeTxMethodList = ['UPGRADE_CONTRACT', 'INIT_CONTRACT'];
/**
 * @description 发起创建合约
 */

interface CallUserContractProps {
  chainId: Chain['chainId'];
  account: Account;
  userContract: UserContract & InvokeUserContract;
  ticket: ChainMakerTicket;
  operation: CallUserContractType;
}
export class CallUserContract {
  props: CallUserContractProps;
  method: string;
  chain: Chain;
  chainClient: Sdk;
  isMultiSign: boolean;
  result: {
    contractResult: TransactionInfo.AsObject;
    txId: string;
  };
  contractBytecode: null;
  constructor(props: CallUserContractProps) {
    this.props = props;
    this.isMultiSign = props.userContract.MULTI_SIGN_REQ;
  }
  async init() {
    const { userContract, chainId, account, operation } = this.props;
    const fileKey = userContract.contractFile || (userContract.params.CONTRACT_BYTECODE as string);
    const userContractFile = fileKey ? await chainStorageUtils.getUploadFile(fileKey) : null;
    this.contractBytecode = await file2Uint8Array(userContractFile);

    const { chain, chainClient } = await initChainSdkFromStorage(chainId, account, { timeout: 10000 });
    this.chain = chain;
    this.chainClient = chainClient;
    // invokeUserContract 需要额外添加订阅
    this.method =
      operation === CallUserContractType.invokeUserContract ? userContract.method : userContractTypeMap[this.method];
  }
  async sendRequest() {
    const { operation, ticket } = this.props;
    sendMessageToContentScript({
      operation,
      ticket,
      data: {
        status: 'info',
        timestamp: getNowSeconds(),
        detail: '正在发起合约请求',
      },
    }); // 3

    try {
      if (this.isMultiSign) {
        await this.callMultiSignRequest();
      } else {
        switch (operation) {
          case CallUserContractType.createUserContract:
            await this.createUserContract();
            break;
          case CallUserContractType.upgradeUserContract:
            await this.upgradeUserContract();
            break;
          case CallUserContractType.invokeUserContract:
            await this.invokeUserContract();
            break;
          default:
            throw new Error(`不支持合约操作:${operation}`);
        }
      }

      if (typeof this.result.contractResult === 'string') {
        return this.handleTimeout();
      }
      await this.handleCallCompleted();
    } catch (e) {
      console.error(e);
      message.error({
        content: `合约操作失败，请检查参数是否正确`,
      });
      sendMessageToContentScript({
        operation,
        data: {
          info: {
            code: MessageInfoCode.error,
            res: JSON.stringify(e),
          },
          status: 'done',
        },
        ticket,
      });
      throw new Error(e);
    }
  }
  async callMultiSignRequest() {
    const { chainClient, props, contractBytecode } = this;
    const { userContract, operation } = props;
    this.result = await chainClient.callUserContract.invokeUserContract({
      contractName: 'MULTI_SIGN',
      method: 'REQ',
      params: {
        SYS_CONTRACT_NAME: 'CONTRACT_MANAGE',
        SYS_METHOD: userContractTypeMap[operation],
        CONTRACT_RUNTIME_TYPE: 'DOCKER_GO',
        CONTRACT_NAME: userContract.contractName,
        CONTRACT_VERSION: userContract.contractVersion,
        CONTRACT_BYTECODE: contractBytecode,
        ...userContract.params,
        _GAS_LIMIT: userContract.limit?.gasLimit,
      },
      withSyncResult: true,
    });
  }
  async createUserContract() {
    const { chainClient, props, contractBytecode } = this;
    const { userContract } = props;
    this.result = (await chainClient.userContractMgr.createUserContract({
      ...userContract,
      contractName: userContract.contractName,
      contractVersion: userContract.contractVersion,
      contractFilePath: contractBytecode,
      runtimeType: userContract.runtimeType,
      params: {
        ...userContract.params,
        _GAS_LIMIT: userContract.limit?.gasLimit,
      },
      userInfoList: [chainClient.userInfo],
      withSyncResult: true,
    })) as { contractResult: TransactionInfo.AsObject; txId: string };
  }
  async upgradeUserContract() {
    const { chainClient, props, contractBytecode } = this;
    const { userContract } = props;
    this.result = (await chainClient.userContractMgr.upgradeUserContract({
      ...userContract,
      contractName: userContract.contractName,
      contractVersion: userContract.contractVersion,
      contractFilePath: contractBytecode,
      runtimeType: userContract.runtimeType,
      params: {
        ...userContract.params,
        _GAS_LIMIT: userContract.limit?.gasLimit,
      },
      userInfoList: [chainClient.userInfo],
      withSyncResult: true,
    })) as { contractResult: TransactionInfo.AsObject; txId: string };
  }
  async invokeUserContract() {
    const { chainClient, props, contractBytecode } = this;
    const { userContract } = props;

    const queryParameters: Record<string, any> = {
      ...userContract.params,
      // 添加gaslimit
      _GAS_LIMIT: userContract.limit?.gasLimit,
    };
    // 对执行合约时的合约文件进行转换
    if (contractBytecode) {
      queryParameters.CONTRACT_BYTECODE = contractBytecode;
    }
    this.result = (await chainClient.callUserContract.invokeUserContract({
      contractName: userContract.contractName,
      params: queryParameters,
      method: userContract.method,
      withSyncResult: true,
    })) as {
      contractResult: TransactionInfo.AsObject;
      txId: string;
    };
  }
  async handleTimeout() {
    const { ticket, account, userContract, operation } = this.props;
    sendMessageToContentScript({
      operation: userContractTypeMap[operation],
      data: {
        status: 'done',
        timestamp: Date.now() / 1000,
        detail: '上链等待超时',
        info: {
          code: MessageInfoCode.timeout,
          txId: this.result.txId,
        },
      },
      ticket,
    });
    return await chainStorageUtils.addTxLog({
      txId: this.result.txId,
      chainId: this.chain.chainId,
      accountName: account.name,
      timestamp: Date.now() / 1000,
      code: 0,
      accountId: account.address,
      contractName: userContract.contractName,
      params: {
        ...userContract.params,
        _GAS_LIMIT: userContract.limit?.gasLimit,
      },
      method: this.method,
      // method: 'create',userContractTypeMap
      status: 'pending',
    });
  }
  async handleCallCompleted() {
    const { result, props, chain } = this;
    const { chainId, account, userContract, ticket, operation } = props;
    const { contractResult } = result.contractResult.transaction.result;
    const { code } = contractResult;

    // 添加交易日志
    await chainStorageUtils.addTxLog({
      txId: result.contractResult.transaction.payload.txId,
      chainId: chain.chainId,
      accountName: account.name,
      timestamp: result.contractResult.blockTimestamp,
      params: userContract.params,
      code,
      accountId: account.address,
      method: this.method,
      status: 'done',
    });

    // gas订阅
    if (contractResult.gasUsed) {
      await addSubscribeTxs({
        chainId,
        account,
        contractInfo: {
          ...userContract,
          contractName: CONTRACT_TYPE.GAS,
          method: userContractTypeMap[operation],
        },
        contractResult: result.contractResult,
      });
    }

    // 执行合并订阅
    if (!(operation in disableSubscribeTxMethodList)) {
      await addSubscribeTxs({
        chainId,
        account,
        contractInfo: userContract,
        contractResult: result.contractResult,
      });
    }

    // 回调
    sendMessageToContentScript({
      operation,
      data: {
        status: code === 0 ? 'done' : 'error',
        timestamp: result.contractResult.blockTimestamp,
        detail: contractResult.message,
        chainNodeResult: result.contractResult.transaction.result,
        info: {
          code: code === 0 ? MessageInfoCode.success : MessageInfoCode.error,
          txId: result.contractResult.transaction.payload.txId,
        },
      },
      ticket,
    });

    return contractResult;
  }
}
