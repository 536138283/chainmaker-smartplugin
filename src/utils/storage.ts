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

async function deleteChain(index: number) {
  const chains = (await chainStore.getItem('chain_list') as Chain[]) ?? [];
  chains.splice(index, 1);
  await chainStore.setItem('chain_list', chains);
  return chains;
}

const storageUtils = {
  addChain,
  getChains,
  deleteChain
};

export default storageUtils;
