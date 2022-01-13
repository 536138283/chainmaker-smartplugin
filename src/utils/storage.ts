import { default as localforage } from 'localforage';
import { Account, Chain, Setting, TxLog } from './interface';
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
 * 默认配置
 */
export const initSettingValues: Setting = {
  proxyHostname: 'http://127.0.0.1:9080',
  proxyHostnameTls: 'http://127.0.0.1:9081',
  lockLife: 3,
};

export default class storageUtils {

  /**
   * @description expire单位是秒
   */
  static async setData<T>(key: string, data: T, expire: number | false) {
    await chainStore.setItem(key, {
      expire: typeof expire === 'number' ? Date.now() + expire * 1000 : expire,
      data,
    });
  }

  static async getData<T>(key: string) {
    const expireData: {
      expire: number,
      data: T
    } = await chainStore.getItem(key);
    if (expireData) {
      if ((typeof expireData.expire === 'number') && expireData.expire < Date.now()) {
        await chainStore.removeItem(key);
        return null;
      }
      return expireData.data;
    }
    return null;
  }


  /**
   * 添加链
   * @param chain
   */
  static async addChain(chain: Chain) {
    const chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
    chains.push(chain);
    await chainStore.setItem('chain_list', chains);
  }

  /**
   * 获取链列表
   */
  static async getChains() {
    return (await chainStore.getItem('chain_list') as Chain[]) ?? [];
  }

  static async getChain(chainId: Chain['chainId']): Promise<Chain | undefined> {
    let chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
    if (chains.length) {
      return chains.find(item => item.chainId === chainId);
    }
  }

  static async deleteChain(index: number) {
    const chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
    const chainsDeleted = chains.splice(index, 1);
    await chainStore.setItem('chain_list', chains);
    chainsDeleted.forEach(item => {
      Promise.all([
        storageUtils.emptyChainAccount(item.chainId),
      ]);
    });
    return chains;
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
    const ids = await Promise.all(items.map((item) => storageUtils.uploadFile(item)));
    return ids;
  }

  static async getUploadFile(id: string): Promise<File | null> {
    return await (chainStore.getItem(`file_${id}`));
  }

  static async getUploadFiles(ids: string[]): Promise<(File | null)[]> {
    return await Promise.all(ids.map((item) => storageUtils.getUploadFile(item)));
  }

  static async deleteUploadFile(id: string): Promise<void> {
    return chainStore.removeItem(`file_${id}`);
  }

  /**
   * 登录信息
   */
  static async setLogin(password): Promise<void> {
    await storageUtils.setData('login_token', md5(password), false);
    return;
  }


  static async getLogin(): Promise<string | null> {
    return chainStore.getItem('login_token');
  }

  /**
   * 用户关闭了插件，处于不活跃状态时，记录该时间，重新唤起插件，过期了，则需要重新输入密码激活
   */
  static async setLoginLife(): Promise<void> {
    const setting = await storageUtils.getSetting();
    await storageUtils.setData('login_life', true, setting.lockLife * 60);
    return;
  }

  static async getLoginLife(): Promise<string> {
    return await storageUtils.getData<string>('login_life');
  }

  static async logoutLogin() {
    return chainStore.removeItem('login_token');
  }

  static async addChainAccount(chainId: string, account: Account) {
    const accounts = await storageUtils.getChainAccounts(chainId);
    accounts.push(account);
    await chainStore.setItem(`chain_account_${chainId}`, accounts);
  }

  static async emptyChainAccount(chainId: string) {
    await chainStore.removeItem(`chain_account_${chainId}`);
  }

  static async deleteChainAccount(chainId: string, index: number) {
    const accounts = (await chainStore.getItem(`chain_account_${chainId}`)) as Account[];
    accounts.splice(index, 1);
    chainStore.setItem(`chain_account_${chainId}`, accounts);
    return accounts;
  }

  static async getChainAccounts(chainId: string) {
    return (await chainStore.getItem(`chain_account_${chainId}`) as Account[]) ?? [];
  }

  static async getTxLogs() {
    return (await chainStore.getItem(`tx_logs`) as TxLog[]) ?? [];
  }

  static async addTxLog(log: TxLog) {
    const logs = await storageUtils.getTxLogs();
    await chainStore.setItem(`tx_logs`, [log, ...logs]);
  }

  /**
   * @description 针对创建合约，需要将文件临时存储
   * @param log
   */
  static async setTempOperation(log: (CreateUserContractRequest | InvokeUserContractRequest) & Pick<ExtensionResponse, 'eventId'>,
  ) {
    if ('contractFile' in log.body) {
      log.body.contractFile = await storageUtils.uploadFile(binaryStringToFile(log.body.contractFile));
    }
    await chainStore.setItem(`temp_operation`, log);
  }

  /**
   * @description 拿出来之后就删除DB存储，只能消费一次
   */
  static async getTempOperation() {
    let item = await chainStore.getItem(`temp_operation`) as unknown as (CreateUserContractRequest | InvokeUserContractRequest) & Pick<ExtensionResponse, 'eventId'>;
    if (item) {
      await chainStore.removeItem('temp_operation');
    }
    return item;
  }

  static async getWindowId() {
    return (await chainStore.getItem(`window_id`)) as number;
  }

  static async setWindowId(log: number) {
    await chainStore.setItem(`window_id`, log);
  }

  static async setActiveTabId(tabId: number) {
    await chainStore.setItem(`active_tab_id`, tabId);
  }

  static async getActiveTabId() {
    return (await chainStore.getItem(`active_tab_id`)) as number;
  }

  static async getSetting(): Promise<Setting> {
    let setting = await storageUtils.getData<Setting>('setting');
    if (setting === null) {
      await storageUtils.setSetting(initSettingValues);
      return initSettingValues;
    }
    return setting;
  };

  static async setSetting(setting: Setting) {
    return await storageUtils.setData('setting', setting, false);
  };


  static clearData() {
    return chainStore.clear();
  }
}
