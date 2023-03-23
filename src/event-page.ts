/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

// Listen to messages sent from other parts of the extension.
import chainStorageUtils, { settingStoreUtils } from './utils/storage';
import { Account, Chain, InvokeUserContract, UserContract } from './utils/interface';
import { TabIdentifier } from 'chrome-tab-identifier';
import * as common_result_pb from '../web-sdk/grpc-web/common/result_pb';
import { getNowSeconds, sendMessageToContentScript } from './utils/tools';
import { type } from 'os';

export type ChainMakerTicket = any;
export type ChainMakerRequest<T, Y> = {
  operation: Y;
  /**
   * 网页透传票据信息，插件本身不做任何处理，只在消息返回时携带
   * 记录事件ID，比operation更为精细，一个event可以接收多次response返回
   */
  ticket?: ChainMakerTicket;
  /**
   * 链id
   */
  chainId?: string;
  /**
   * 用户地址
   */
  accountAddress?: string;
  body?: T;
}

/**
 * 创建用户合约
 */
export type CreateUserContractRequest = ChainMakerRequest<UserContract, 'createUserContract'>;


/**
 * 调用用户合约
 */
export type InvokeUserContractRequest = ChainMakerRequest<InvokeUserContract, 'invokeUserContract'>;

/**
 * 导入链
 */
export type SendRequestImportChainConfig = ChainMakerRequest<Chain, string>;

/**
 * 导入账户
 */

interface AccountParams {
  userSignKeyBase64:string
  userSignCrtBase64:string
  userPublicKeyBase64:string
  name:string,
  crtName:string,
  address:string,
  orgId: string,
}
export type SendRequestImportAccountConfig = ChainMakerRequest<AccountParams, string>;
/**
 * 调用通用
 */
export type SendRequestParam = ChainMakerRequest<any, string>;

type ResponseStatus ='info' | 'error' | 'warn' | 'success' | 'done';
/**
 * 拓展程序回复网页消息结构
 */
export interface ExtensionResponse {
  /**
   * 记录来自哪个操作的响应
   */

  operation?: string;

  ticket?: ChainMakerTicket;
  /**
   * 链id
   */
  chainId?: string;
  /**
   * 用户地址
   */
  accountAddreess?: string;

  data?: {
    /**
     * 如果是done/error，则为该ticket的最后一条消息，之后不会有任何消息发送
     */
    status: ResponseStatus;

    /**
     * 单位秒，针对交易后发回的时间为准确的出块时间等价于如下字段
     * @see TxLog.timestamp
     */
    timestamp?: number;

    /**
     * 详情，针对status=success时显示的信息为chainNodeResult.contractResult.message
     */
    detail?: string;

    /**
     * 链节点交易返回完整信息，这里透传暴露给接入dapp
     */
    chainNodeResult?: common_result_pb.Result.AsObject;

    /**
     *  其他 消息数据
     */
    info?: any;
  };
}

const tabIdentifier = new TabIdentifier();
const openPopup = async () => {
  return new Promise((resolve, reject) => {
    chrome.windows.create(
      {
        url: `popup.html`,
        type: 'popup',
        height: 620,
        width: 357,
        left: 100,
        top: 100,
        focused: true,
      },
      async function (v) {
        try {
        
          // HACK
          chrome.runtime.getPlatformInfo(function (info) {
            if (info.os === 'win') {
              // win下窗体宽度初始化时不正确
              chrome.windows.update(v.id, { width: 357 + 16 });
            }
          });
          const existVid = await settingStoreUtils.getWindowId();
          existVid && chrome.windows.get(existVid, window => {
            window && chrome.windows.remove(existVid);
          });
          await settingStoreUtils.setWindowId(v.id);
          resolve(existVid)
        } catch (error) {
          reject(error)
        }
      });
  })
}


const getConnectAccounts = async ()=>{
  return new Promise((resolve, reject) =>{
    chrome.tabs.query(
      { active: true },
      async tabs => {
        try {
          const host = tabs[0].url?.match(/^https?:\/\/[^\/]+/)[0];
          const currentChainAccounts = await chainStorageUtils.getCurrentChainAccounts();
          const selectedChain = await chainStorageUtils.getSelectedChain();
          const accounts = currentChainAccounts.filter(item => {
            return item.authHosts?.indexOf(host) > -1;
          }).map(ac => {
            const { color, address, isCurrent } = ac;
            return { color, address, isCurrent };
          })
          const {chainName,chainId} = selectedChain;
          resolve({
            accounts:accounts,
            chain:{chainName,chainId},
          })
        } catch (error) {
          reject(error)
        }
      }
    );
  })
}

type MessageGreator =(request:ChainMakerRequest<any, any>) =>string;
type OperationAction = (request:ChainMakerRequest<any, any>)=>Promise<any>|any
interface OperationConfig {
  // 操作类型
  type: "GET_DATE" | "SET_DATE" | "PAGE_ACTION"
  //响应状态
  resStatus: ResponseStatus
  // 传递给dapp消息 @default 插件已唤起，请在插件继续操作
  sendMessage?: string | MessageGreator
  // 操作行为，返回数据会传递给dapp
  action?: OperationAction
}
const defaultMessage = "插件已唤起，请在插件继续操作"
const operationMap:Record<string, OperationConfig> = {
  "debug":{
    type:"SET_DATE",
    resStatus:"success",
    sendMessage:(request)=>request.body.debug ? 'debug模式开启，请小心操作' : 'debug模式已关闭',
    action: async (request)=>{
      if(!request.body) throw new Error("request.body不能为空")
      await settingStoreUtils.setDebug(request.body.debug);
    }
  },
  "createUserContract":{
    type:"PAGE_ACTION",
    resStatus:"info",
    sendMessage:"插件已唤起，请在插件上选择网络/账户发起上链请求"
  },
  "invokeUserContract":{
    type:"PAGE_ACTION",
    resStatus:"info",
    sendMessage:"插件已唤起，请在插件上选择网络/账户发起上链请求"
  },
  "openAccountSignature":{
    type:"PAGE_ACTION",
    resStatus:"info",
    sendMessage:"插件已唤起，请在插件上选择链接的账户"
  },
  "openConnect":{
    type:"PAGE_ACTION",
    resStatus:"info",
  },
  "getConnectAccounts":{
    type:"GET_DATE",
    resStatus:"done",
    action: getConnectAccounts
  },
  "importChainConfig":{
    type:"PAGE_ACTION",
    resStatus:"info",
  },
  "importAccountConfig":{
    type:"PAGE_ACTION",
    resStatus:"info",
  }
}

class ChainMakerOperation {
  strategies = {}
  attatch(name:string, strategy:(resquest:ChainMakerRequest<any, any> & {
    tabId: number;
    from?: string;
  },operationConfig:OperationConfig)=>Promise<any>) {
      this.strategies[name] = strategy
  }
  async bootstrap(request, operationConfig):Promise<{message:string, status:ResponseStatus, info:any} > {
    const {
      type,
      sendMessage,
      resStatus,
    } = operationConfig
    let info = null
    let status:ResponseStatus = resStatus || "info"
    let message = typeof sendMessage === 'function'?sendMessage(request):sendMessage|| defaultMessage

    if (!this.strategies[type]) {
      status = "error"
      message = `不支持operation类型,operation:${request.operation}, type:${type}`
      console.error(message)
    }else {
      try {
        info = await this.strategies[type](request, operationConfig)
      } catch (error) {
        status = "error"
        message = String(error)
        console.error(message)
      }
    }
    return {status, message, info}
  }
}

const chainMakerOperation = new ChainMakerOperation()

chainMakerOperation.attatch("SET_DATA", async (request, operationConfig)=>{
   operationConfig.action?.(request,)
})
chainMakerOperation.attatch("GET_DATA",async (request, operationConfig)=>{
  return operationConfig.action?.(request)
})
chainMakerOperation.attatch("PAGE_ACTION",async (request, operationConfig)=>{
  await chainStorageUtils.setTempOperation(request);
  await openPopup()
  return await operationConfig.action?.(request)
})


chrome.runtime.onMessage.addListener(async (request: ChainMakerRequest<any, any> & {
  tabId: number;
  from?: string;
}, _sender, sendResponse) => {
  // onMessage must return "true" if response is async.
  const operationConfig = operationMap[request.operation]
  if (!request || !request.tabId || request.from === 'chainmaker-plugin' || !operationConfig) {
    return true;
  }
  await chainStorageUtils.setActiveTabId(request.tabId);
  const {message, status, info} = await chainMakerOperation.bootstrap(request, operationConfig)
  sendMessageToContentScript({
    operation: request.operation,
    data: {
      status,
      detail:message,
      info,
      timestamp: getNowSeconds(),
    },
    ticket: request.ticket,
  });
  return true;
});

chrome.runtime.onMessageExternal.addListener(async function (
  _request,
  sender,
  sendResponse,
) {
  // console.log(_request);
  return true;
});

chrome.runtime.onConnect.addListener(function (port) {
  if (port.name === 'popup') {
    port.onDisconnect.addListener(async function () {
      const [login, lock] = await Promise.all([
        chainStorageUtils.getLogin(),
        chainStorageUtils.getLoginLock(),
      ]);
      if (login && !lock) {
        chainStorageUtils.setLoginLife();
      }
      // console.log('popup has been closed');
    });
  }
});
