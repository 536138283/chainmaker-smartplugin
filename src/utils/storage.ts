/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import { default as localforage } from 'localforage';
import { Account, Chain, PluginSetting, TxLog } from './interface';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserContractRequest, ExtensionResponse, InvokeUserContractRequest } from '../event-page';
import md5 from 'md5';

function binaryStringToFile(fileStr: string) {
  const array = new Uint8Array(fileStr.length);
  for (let i = 0; i < fileStr.length; i++) {
    array[i] = fileStr.charCodeAt(i);
  }
  return new File([new Blob([array], { type: 'application/octet-stream' })], 'contract');
}

const chainStore = localforage.createInstance({
  name: 'chain',
  version: 1.0,
  driver: localforage.INDEXEDDB,
});

/**
 * setting用于非跟链有直接关系，不考虑存储周期的数据，比如窗体ID缓存
 */
const settingStore = localforage.createInstance({
  name: 'setting',
  version: 1.0,
  driver: localforage.INDEXEDDB,
});

/**
 * 默认配置
 */
export const initSettingValues: PluginSetting = {
  proxyHostname: CHAIN_MAKER.proxyServerURL,
  proxyHostnameTls: CHAIN_MAKER.proxyServerURL2,
  /**
   * @description 分钟
   */
  lockLife: 30,
};

const localForgeUtils = {

  /**
   * @param expire 单位是秒
   */
  setData: async <T>(store: LocalForage, key: string, data: T, expire: number | false) => {
    await store.setItem(key, {
      expire: typeof expire === 'number' ? Date.now() + expire * 1000 : expire,
      data,
    });
  },

  getData: async <T>(store: LocalForage, key: string): Promise<any> => {
    const expireData: {
      expire: number,
      data: T
    } = await store.getItem(key);
    if (expireData) {
      if ((typeof expireData.expire === 'number') && expireData.expire < Date.now()) {
        await store.removeItem(key);
        return null;
      }
      return expireData.data;
    }
    return null;
  },
  removeData: <T>(store: LocalForage, key: string) => {
    store.removeItem(key);
  },
};

export default class chainStorageUtils {

  /**
   * @param expire 单位是秒
   */
  static async setData<T>(key: string, data: T, expire: number | false) {
    await localForgeUtils.setData(chainStore, key, data, expire);
  }

  static async getData<T>(key: string) {
    return await localForgeUtils.getData(chainStore, key);
  }

  static async removeData<T>(key: string) {
    await localForgeUtils.removeData(chainStore, key);
  }

  /**
   * 添加链
   * @param chain
   */
  static async addChain(chain: Chain): Promise<Chain[]> {
    const chains = (await chainStorageUtils.getData('chain_list') as Chain[]) ?? [];
    let newChains = [chain, ...chains];
    await chainStorageUtils.setData('chain_list', newChains, false);
    return newChains;
  }

  /**
   * 获取链列表
   */
  static async getChains() {
    return (await chainStorageUtils.getData('chain_list') as Chain[]) ?? [];
  }

  static async getChain(chainId: Chain['chainId']): Promise<Chain | undefined> {
    let chains = (await chainStorageUtils.getData('chain_list') as Chain[]) ?? [];
    if (chains.length) {
      return chains.find(item => item.chainId === chainId);
    }
  }

  static async setChains(chains: Chain[]) {
    return (await chainStorageUtils.setData('chain_list', chains, false));
  }

  static async deleteChain(index: number) {
    const chains = (await chainStorageUtils.getData('chain_list') as Chain[]) ?? [];
    const chainsDeleted = chains.splice(index, 1);
    await chainStorageUtils.setData('chain_list', chains, false);
    chainsDeleted.forEach(item => {
      Promise.all([
        chainStorageUtils.emptyChainAccount(item.chainId),
      ]);
    });
    return chains;
  }

  static async updateChain(chainId: Chain['chainId'], p: Partial<Chain>) {
    let chains = (await chainStorageUtils.getData('chain_list') as Chain[]) ?? [];
    let updatedChain: Chain;
    chains.forEach(item => {
      if (item.chainId === chainId) {
        Object.keys(p).forEach(k => {
          item[k] = p[k];
        });
        updatedChain = item;
      }
    });
    await chainStorageUtils.setChains(chains);
    return { updatedChain, chains };
  }

  static async uploadFile(item: File): Promise<string> {
    if (!(item instanceof File)) {
      return null;
    }
    const id = uuidv4();
    await chainStore.setItem(`file_${id}`, item);
    return id;
  }

  static async uploadFiles(items: File[]): Promise<string[]> {
    const ids = await Promise.all(items.map((item) => chainStorageUtils.uploadFile(item)));
    return ids;
  }

  static async getUploadFile(id: string): Promise<File | null> {
    return await (chainStore.getItem(`file_${id}`));
  }

  static async getUploadFiles(ids: string[]): Promise<(File | null)[]> {
    return await Promise.all(ids.map((item) => chainStorageUtils.getUploadFile(item)));
  }

  /**
   * 登录信息
   */
  static async setLogin(password): Promise<void> {
    await chainStorageUtils.setData('login_token', md5(password), false);
    return;
  }


  static async getLogin(): Promise<string | null> {
    return chainStorageUtils.getData('login_token');
  }

  /**
   * 用户关闭插件时，记录该时间，重新唤起插件，来判断是否过期， 如果重新输入密码激活
   */
  static async setLoginLife(): Promise<void> {
    const setting = await chainStorageUtils.getSetting();
    await chainStorageUtils.setData('login_life', true, setting.lockLife * 60);
    return;
  }

  static async getLoginLife(): Promise<string> {
    return await chainStorageUtils.getData<string>('login_life');
  }

  /**
   * @description true表示锁屏
   */
  static async setLoginLock() {
    await chainStorageUtils.setData('login_lock', true, false);
    return;
  }

  static async removeLoginLock() {
    await chainStorageUtils.removeData('login_lock');
    return;
  }


  static async getLoginLock() {
    return await chainStorageUtils.getData<boolean>('login_lock');
  }

  /**
   * 记录签名记录时间
   */
  static async setLastTransTime() {
    const setting = await chainStorageUtils.getSetting();
    await chainStorageUtils.setData('last_signature_time', Date.now(), setting.lockLife * 60);
  }

  static async getLastTransTime() {
    return await chainStorageUtils.getData('last_signature_time');
  }

  static async addChainAccount(chainId: string, account: Account) {
    const accounts = await chainStorageUtils.getChainAccounts(chainId);
    let newAccounts = [account, ...accounts];
    await chainStorageUtils.setData(`chain_account_${chainId}`, newAccounts, false);
    return newAccounts;
  }

  static async emptyChainAccount(chainId: string) {
    await chainStorageUtils.removeData(`chain_account_${chainId}`);
  }

  static async deleteChainAccount(chainId: string, index: number) {
    const accounts = (await chainStorageUtils.getData(`chain_account_${chainId}`)) as Account[];
    accounts.splice(index, 1);
    await chainStorageUtils.setData(`chain_account_${chainId}`, accounts, false);
    return accounts;
  }

  static async getChainAccounts(chainId: string) {
    return (await chainStorageUtils.getData(`chain_account_${chainId}`) as Account[]) ?? [];
  }

  // 根据addr获取当前链的帐号
  static async getLogAccountByAddr(address:string){
    const chain = (await chainStorageUtils.getData(`active_chain_id`)) as Chain;
    const chainId = chain.chainId;
    const accounts = (await chainStorageUtils.getData(`chain_account_${chainId}`) as Account[]) ?? [];
    const account = accounts.filter(ac=>ac.address===address)
    if(account[0]){
      // await chainStorageUtils.setData('log_account',account[0],false);
      return account[0];
    }else{
      console.error('当前链不存在这个用户！');    
      return;
    }
  }
  
  // 根据addr设置当前链帐号
  static async setLogAccount(address:string){
    const account = await chainStorageUtils.getLogAccountByAddr(address);
    if(account){
      await chainStorageUtils.setData('log_account',account,false);
      return account;
    }
  }

  static async getTxLogs(chainId: Chain['chainId']) {
    return (await chainStorageUtils.getData(`tx_logs_${chainId}`) as TxLog[]) ?? [];
  }

  /**
   * DB中存储顺序为倒序
   * @param log
   */
  static async addTxLog(log: TxLog) {
    const logs = await chainStorageUtils.getTxLogs(log.chainId);
    await chainStorageUtils.setData(`tx_logs_${log.chainId}`, [log, ...logs], false);
  }

  /**
   * @description 针对创建合约，需要将文件临时存储
   * @param log
   */
  static async setTempOperation(log: CreateUserContractRequest | InvokeUserContractRequest,
  ) {
    if ('contractFile' in log.body) {
      log.body.contractFile = await chainStorageUtils.uploadFile(binaryStringToFile(log.body.contractFile));
    }
    await chainStorageUtils.setData(`temp_operation`, log, false);
  }

  /**
   * @description 拿出来之后就删除DB存储，只能消费一次
   */
  static async getTempOperation() {
    let item = await chainStorageUtils.getData(`temp_operation`) as unknown as (CreateUserContractRequest | InvokeUserContractRequest);
    if (item) {
      await chainStorageUtils.removeData('temp_operation');
    }
    return item;
  }


  static async setActiveTabId(tabId: number) {
    await chainStorageUtils.setData(`active_tab_id`, tabId, false);
  }

  static async getActiveTabId() {
    return (await chainStorageUtils.getData(`active_tab_id`)) as number;
  }

  static async getSetting(): Promise<PluginSetting> {
    let setting = await chainStorageUtils.getData<PluginSetting>('setting');
    if (setting === null) {
      await chainStorageUtils.setSetting(initSettingValues);
      return initSettingValues;
    }
    return setting;
  };

  static async setSetting(setting: PluginSetting) {
    return await chainStorageUtils.setData('setting', setting, false);
  };

  static clearData() {
    return chainStore.clear();
  }

  static async setSelectedChain(chainId: Chain) {
    await chainStorageUtils.setData(`active_chain_id`, chainId, false);
  }

  static async getSelectedChain() {
    return (await chainStorageUtils.getData(`active_chain_id`)) as Chain;
  }
}

export const settingStoreUtils = {
  getWindowId: () => {
    return localForgeUtils.getData(settingStore, `window_id`);
  },
  setWindowId: (id: number) => {
    return localForgeUtils.setData(settingStore, `window_id`, id, false);
  },

  setDebug: (debug: boolean) => {
    localStorage.setItem('debug', String(debug));
  },
  getDebug: () => {
    return localStorage.getItem('debug')==='true';
  },
};
