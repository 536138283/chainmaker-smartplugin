// Listen to messages sent from other parts of the extension.
import storageUtils from './utils/storage';

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // onMessage must return "true" if response is async.
  let isResponseAsync = false;

  if (request.popupMounted) {
    console.log('eventPage notified that popup.tsx has mounted.');
  }

  return isResponseAsync;
});

/**
 * @description 创建用户合约
 */
export interface CreateUserContractRequest {
  operation: 'createUserContract';
  body?: {
    contractName: string;
    contractVersion: string;
    contractFile: File;
    runtimeType: string;
    params: {
      [index: string]: string;
    };
  };
}

/**
 * @description 调用用户合约
 */
export interface InvokeUserContractRequest {
  operation: 'invokeUserContract';
  body?: {
    contractName: string;
    method: string;
    params: {
      [index: string]: string;
    };
  };
}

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
        chrome.windows.create({
          url: `popup.html`,
          type: 'popup',
          height: 600,
          width: 357,
          left: 100,
          top: 100,
        }, function () {
          sendResponse({ data: { status: 'ok' } });
        });
      }
    }
    return true;
  });
