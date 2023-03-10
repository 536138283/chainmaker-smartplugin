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
    status: 'info' | 'error' | 'warn' | 'success' | 'done';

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
const openPopup = (fn) => {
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
      await fn(v);
    });
}

chrome.runtime.onMessage.addListener(async (request: ChainMakerRequest<any, any> & {
  tabId: number;
  from?: string;
}, _sender, sendResponse) => {
  // onMessage must return "true" if response is async.
  // chrome.tabs.query(
  //   { active: true, currentWindow: true },
  //   tabs => console.log(tabs[0])
  // );
  // console.log(request);
  if (!request || !request.tabId || request.from === 'chainmaker-plugin') {
    return true;
  }
  await chainStorageUtils.setActiveTabId(request.tabId);
  if (request.operation === 'debug' && request.body) {
    await settingStoreUtils.setDebug(request.body.debug);
    sendMessageToContentScript({
      operation: request.operation,
      data: {
        status: 'success',
        detail: request.body.debug ? 'debug模式开启，请小心操作' : 'debug模式已关闭',
        timestamp: getNowSeconds(),
      },
      ticket: request.ticket,
    });
  } else {
    switch (request.operation) {
      case 'createUserContract':
      case 'invokeUserContract':
        await chainStorageUtils.setTempOperation(request);
        // 每次开启新窗体，然后将存在的窗体删除
        openPopup(async function (v) {
          sendMessageToContentScript({
            operation: request.operation,
            data: {
              status: 'info',
              detail: '插件已唤起，请在插件上选择网络/账户发起上链请求',
              timestamp: getNowSeconds(),
            },
            ticket: request.ticket,
          });
          sendResponse({
            data: { status: 'done' },
            operation: request.operation,
            ticket: request.ticket,
          });
        });
        break;
      case 'openConnect':
      case 'openAccountSignature':
        await chainStorageUtils.setTempOperation(request);
        openPopup(async function (v) {
          sendMessageToContentScript({
            operation: request.operation,
            data: {
              status: 'info',
              detail: '插件已唤起，请在插件上选择链接的账户',
              timestamp: getNowSeconds(),
            },
            ticket: request.ticket,
          });
          sendResponse({
            data: { status: 'done' },
            operation: request.operation,
            ticket: request.ticket,
          });
        })
        break;
      case 'getConnectAccounts':
        chrome.tabs.query(
          { active: true },
          async tabs => {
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
            sendMessageToContentScript({
              data: {
                status: 'done',
                timestamp: getNowSeconds(),
                info: {
                  accounts:accounts,
                  chain:{chainName,chainId},
                }
              },
              operation: request.operation,
              ticket: request.ticket,
            });
          }
        );
        break;
      case 'importChainConfig':
        await chainStorageUtils.setTempOperation(request);
        openPopup(async function (v) {
          sendMessageToContentScript({
            operation: request.operation,
            data: {
              status: 'info',
              detail: '插件已唤起，请在插件上确认导入链配置',
              timestamp: getNowSeconds(),
            },
            ticket: request.ticket,
          });
          sendResponse({
            data: { status: 'done' },
            operation: request.operation,
            ticket: request.ticket,
          });
        })
        break;
      case 'importAccountConfig':
        await chainStorageUtils.setTempOperation(request);
        openPopup(async function (v) {
          sendMessageToContentScript({
            operation: request.operation,
            data: {
              status: 'info',
              detail: '插件已唤起，请在插件上确认导入账户配置',
              timestamp: getNowSeconds(),
            },
            ticket: request.ticket,
          });
          sendResponse({
            data: { status: 'done' },
            operation: request.operation,
            ticket: request.ticket,
          });
        })
        break;
        default:
        break;
    }
  }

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
