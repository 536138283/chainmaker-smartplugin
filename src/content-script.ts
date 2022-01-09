console.log('content-script loaded.');

chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {
    window.postMessage({ type: 'FROM_CONTENT', text: message }, '*');
  },
);
