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

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // onMessage must return "true" if response is async.
  let isResponseAsync = false;

  if (request.popupMounted) {
    console.log('eventPage notified that popup.tsx has mounted.');
  }

  return isResponseAsync;
});

/**
 * 缓存windowID，避免创建多个
 */
let vid = null;

chrome.runtime.onMessageExternal.addListener(
  async function (request: {
    operation?: 'installCheck'
  } | CreateUserContractRequest | InvokeUserContractRequest, sender, sendResponse) {
    if (request) {
      if (request.operation === 'installCheck') {
        const manifestData = chrome.runtime.getManifest();
        sendResponse({ data: { version: manifestData.version } });
      } else if (request.operation == 'createUserContract'
        || request.operation == 'invokeUserContract') {
        await storageUtils.setTempOperation(request);
        const exist = vid && await new Promise(resolve => {
          chrome.windows.get(vid, function (chromeWindow) {
            resolve(chromeWindow);
          });
        });
        if (exist) {
          chrome.windows.update(vid, { focused: true });
        } else {
          chrome.windows.create({
            url: `popup.html`,
            type: 'popup',
            height: 600,
            width: 357,
            left: 100,
            top: 100,
          }, function (v) {
            vid = v.id;
            sendResponse({ data: { status: 'ok' } });
          });
        }
      }
    }
    return true;
  });
