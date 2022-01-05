import { default as localforage } from 'localforage';
import { Account, Chain, TxLog } from './interface';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserContractRequest, InvokeUserContractRequest } from '../event-page';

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

export default class storageUtils {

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
        storageUtils.deleteUploadFile(item.nodeKeyFile),
        storageUtils.deleteUploadFile(item.nodeCrtFile),
        storageUtils.deleteUploadFile(item.nodeTrustRootCrtFile),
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

  static async setLogin(password): Promise<void> {
    chainStore.setItem('login_token', password);
    return;
  }

  static async getLogin(): Promise<string | null> {
    return chainStore.getItem('login_token');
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
  static async setTempOperation(log: CreateUserContractRequest | InvokeUserContractRequest) {
    console.log('Class: storageUtils, Function: setTempOperation, Line 128, Param: log.body', log.body);
    if ('contractFile' in log.body) {
      debugger;
      log.body.contractFile = await storageUtils.uploadFile(binaryStringToFile(log.body.contractFile));
      debugger;
    }
    await chainStore.setItem(`temp_operation`, log);
  }

  /**
   * @description 拿出来之后就删除DB存储，只能消费一次
   */
  static async getTempOperation() {
    let item = await chainStore.getItem(`temp_operation`) as unknown as (CreateUserContractRequest | InvokeUserContractRequest);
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
};
