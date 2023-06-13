import { createIconToken } from '../components/contract-logo';
import { CONTRACT_TYPE } from '../config/contract';
import { contractStoreUtils } from '../utils/storage';

export async function initChainSubscribe(chain) {
  if (chain.enableGas) {
    // 开启gass则订阅gass合约
    await contractStoreUtils.setSubscribe(chain.chainId, {
      contractType: CONTRACT_TYPE.GAS,
      contractIcon: createIconToken(),
      contractName: 'GAS',
    });
  }
  // 订阅链默认合约
  const subDefaultContractList = chain.default_contract?.map(({ contractName, contractType }) =>
    contractStoreUtils.setSubscribe(chain.chainId, {
      contractName,
      contractType,
      contractIcon: createIconToken(),
    }),
  );
  if (subDefaultContractList) {
    try {
      await Promise.all(subDefaultContractList);
    } catch (error) {
      console.error('订阅链默认合约错误', error);
    }
  }
}
