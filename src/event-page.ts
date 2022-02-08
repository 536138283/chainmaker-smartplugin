/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

// Listen to messages sent from other parts of the extension.
import chainStorageUtils, { settingStoreUtils } from './utils/storage';
import { InvokeUserContract, UserContract } from './utils/interface';
import { getNowSeconds, sendMessageToContentScript } from './utils/utils';

/**
 * @description 创建用户合约
 */
export interface CreateUserContractRequest {
  operation: 'createUserContract';
  body?: UserContract;
}

/**
 * @description 调用用户合约
 */
export interface InvokeUserContractRequest {
  operation: 'invokeUserContract';
  body?: InvokeUserContract;
}

/**
 * 拓展程序回复网页消息结构
 */
export interface ExtensionResponse {
  /**
   * @description 记录来自哪个操作的响应
   */
  operation: 'installCheck' | 'createUserContract' | 'invokeUserContract';
  /**
   * @description 记录事件ID，比operation更为精细，一个event可以接收多次response返回
   */
  eventId: string;

  data: {
    /**
     * @description 如果是done/error，则为该eventId的最后一条消息，之后不会有任何消息发送
     */
    status: 'info' | 'error' | 'warn' | 'success' | 'done';

    /**
     * @description 单位秒
     */
    timestamp?: number;

    /**
     * @description 详情
     */
    detail?: string;
  };
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // onMessage must return "true" if response is async.
  let isResponseAsync = false;

  if (request.popupMounted) {
    console.log('eventPage notified that popup.tsx has mounted.');
  }

  return isResponseAsync;
});

chrome.runtime.onMessageExternal.addListener(async function (
  request:
    | {
    operation?: 'installCheck';
  }
    | CreateUserContractRequest
    | InvokeUserContractRequest,
  sender,
  sendResponse,
) {
  if (request) {
    await chainStorageUtils.setActiveTabId(sender.tab.id);
    const eventId = Date.now().toString();
    if (request.operation === 'installCheck') {
      const manifestData = chrome.runtime.getManifest();
      sendResponse({
        data: { version: manifestData.version, status: 'done' },
        operation: request.operation,
        eventId,
      });
    } else if (
      request.operation == 'createUserContract' ||
      request.operation == 'invokeUserContract'
    ) {
      await chainStorageUtils.setTempOperation({ ...request, eventId: eventId });
      // 每次开启新窗体，然后将存在的窗体删除
      chrome.windows.create(
        {
          url: `popup.html`,
          type: 'popup',
          height: 600,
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
          await settingStoreUtils.setWindowId(v.id);
          sendMessageToContentScript({
            operation: request.operation,
            data: {
              status: 'info',
              detail:
                request.operation === 'createUserContract'
                  ? '创建合约开始，请选择网络/账户'
                  : '部署合约开始，请选择网络/账户',
              timestamp: getNowSeconds(),
            },
            eventId,
          });
          sendResponse({
            data: { status: 'done' },
            operation: request.operation,
            eventId,
          });
          existVid && chrome.windows.remove(existVid);
        },
      );
    }
  }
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
      console.log('popup has been closed');
    });
  }
});
