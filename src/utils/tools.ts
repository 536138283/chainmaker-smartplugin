import axios from 'axios';
import { ExtensionResponse } from '../event-page';
import chainStorageUtils from './storage';

/**
 * 发布消息到网页的contentScript
 * @see https://developer.chrome.com/docs/extensions/reference/tabs/#method-sendMessage
 */

// TODO: 会触发window.addEventListener('message',... )
export function sendMessageToContentScript(message: ExtensionResponse) {
  chainStorageUtils.getActiveTabId().then((tabId) => {
    if (!tabId) {
      return;
    }
    chrome.tabs.sendMessage(tabId, {
      ...message,
      from: 'chainmaker-plugin',
    });
  });
}

export const getNowSeconds = () => Math.ceil(Date.now() / 1000);

const accountAddressReg = /^([a-fA-F\d]{40})$/;
export const isAccountAddress = (str) => accountAddressReg.test(str);

export async function checkVersion() {
  return await axios
    .get('https://git.chainmaker.org.cn/chainmaker/chainmaker-smartplugin/-/raw/master/package.json')
    .then((res) => {
      // @ts-ignore
      const curV = chrome.runtime.getManifest().version.split('.');
      const serverV = res.data.version.split('.');
      // 只对比3位版本号
      for (let i = 0; i < 2; i++) {
        const s = Number(serverV[i]);
        const c = Number(curV[i]);
        if (s > c) {
          return true;
        }
        if (s < c) {
          return false;
        }
      }
      return false;
    });
}
