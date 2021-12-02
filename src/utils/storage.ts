import { default as localforage } from 'localforage';
import { Chain } from './interface';

const chainStore = localforage.createInstance({
  name: 'chain',
  version: 1.0,
  driver: localforage.WEBSQL,
});

/**
 * 添加链
 * @param chain
 */
async function addChain(chain: Chain) {
  const chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
  chains.push(chain);
  await chainStore.setItem('chain_list', chains);
}

/**
 * 获取链列表
 */
async function getChains() {
  return (await chainStore.getItem('chain_list') as Chain[]) ?? [];
}

const storageUtils = {
  addChain,
  getChains,
};

export default storageUtils;
