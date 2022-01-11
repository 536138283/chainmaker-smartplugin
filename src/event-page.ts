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
  /**
   * @description 记录事件ID，比operation更为精细，一个event可以接收多次response返回
   */
  eventId: string;

  data: {
    status: 'info' | 'error' | 'warn' | 'success',
    // /**
    //  * @description 合约名称
    //  */
    // contractName?: string;
    //
    // /**
    //  * @description 区块链网络ID
    //  * 需要注意chainId下contractName需要唯一
    //  */
    // chainId?: string;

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
        const eventId = Date.now().toString();
        await storageUtils.setTempOperation({ ...request, eventId: eventId });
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
            sendResponse({ data: { status: 'ok' }, operation: request.operation, eventId });
          });
        });
      }
    }
    return true;
  });
