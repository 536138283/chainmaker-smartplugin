import { default as localforage } from 'localforage';
import { Chain, ChainFile } from './interface';
import { v4 as uuidv4 } from 'uuid';
import md5 from 'md5';

const chainStore = localforage.createInstance({
  name: 'chain',
  version: 1.0,
  driver: localforage.INDEXEDDB,
  storeName: 'chain',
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

  static async deleteChain(index: number) {
    const chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
    const chainsDeleted = chains.splice(index, 1);
    await chainStore.setItem('chain_list', chains);
    chainsDeleted.forEach(item => {
      Promise.all([
        storageUtils.deleteUploadFile(item.userKeyFile),
        storageUtils.deleteUploadFile(item.userCrtFile),
        storageUtils.deleteUploadFile(item.nodeKeyFile),
        storageUtils.deleteUploadFile(item.nodeCrtFile),
        storageUtils.deleteUploadFile(item.nodeTrustRootCrtFile),
      ]);
    });
    return chains;
  }

  static async uploadFile(item: File): Promise<string> {
    const id = uuidv4();
    const value: ChainFile = {
      filename: item.name,
      file: URL.createObjectURL(item),
    };
    await chainStore.setItem(`file_${id}`, value);
    return id;
  }

  static async getUploadFile(id: string): Promise<ChainFile | null> {
    return await (chainStore.getItem(`file_${id}`) as Promise<ChainFile>);
  }

  static async deleteUploadFile(id: string): Promise<void> {
    return chainStore.removeItem(`file_${id}`);
  }

  static async setLogin(password): Promise<void> {
    chainStore.setItem('login_token', md5(password));
    return;
  }

  static async getLogin(): Promise<string | null> {
    return chainStore.getItem('login_token');
  }

  static async logoutLogin() {
    return chainStore.removeItem('login_token');
  }
};
