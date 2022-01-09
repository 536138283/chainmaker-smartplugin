// Listen to messages sent from other parts of the extension.
import storageUtils from './utils/storage';
import { InvokeUserContract, UserContract } from './utils/interface';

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
  operation: 'installCheck' | 'createUserContract' | 'invokeUserContract',
  data: {
    status: 'ok' | 'fail',
    /**
     * @description 秒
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

chrome.runtime.onMessageExternal.addListener(
  async function (request: {
    operation?: 'installCheck'
  } | CreateUserContractRequest | InvokeUserContractRequest, sender, sendResponse) {
    if (request) {
      if (request.operation === 'installCheck') {
        const manifestData = chrome.runtime.getManifest();
        sendResponse({ data: { version: manifestData.version }, operation: request.operation });
      } else if (request.operation == 'createUserContract'
        || request.operation == 'invokeUserContract') {
        await storageUtils.setTempOperation(request);
        chrome.windows.create({
          url: `popup.html`,
          type: 'popup',
          height: 640,
          width: 357,
          left: 100,
          top: 100,
          focused: true,
        }, async function (v) {
          const existVid = await storageUtils.getWindowId();
          await storageUtils.setWindowId(v.id);
          existVid && chrome.windows.remove(existVid, (res) => {
            sendResponse({ data: { status: 'ok' }, operation: request.operation });
          });
        });
      }
    }
    return true;
  });
