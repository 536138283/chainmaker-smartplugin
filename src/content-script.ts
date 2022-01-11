console.log('content-script loaded.');

/**
 * 关于message类型定义
 * @see ExtensionResponse
 */
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    console.log(message, sender);
    window.postMessage(message, '*');
  },
);
