import { ACCOUNT_MODE, expiredProxyServerURL, expiredProxyServerURL2 } from '../config/chain';
import { OFFICIAL_CHAIN_CERT, OFFICIAL_CHAIN_PK } from '../config/official-chain';
import { AccountForm, Chain } from '../utils/interface';
import chainStorageUtils, { settingStoreUtils } from './storage';
import { getChainConfig } from './utils';

/**
 * 官方内置链,ChainId需保持一致
 */

// node1.chainmaker.org.cn 152.136.217.46
// node2.chainmaker.org.cn 49.232.86.161
// node3.chainmaker.org.cn 82.157.120.56
// node4.chainmaker.org.cn 152.136.210.129

export async function retryOfficialChain(values: AccountForm, chain: Chain) {
  let chainConfig = null;
  let okChain: Chain;
  // 兼容
  const chainList = chain.accountMode === ACCOUNT_MODE.CERT ? OFFICIAL_CHAIN_CERT : OFFICIAL_CHAIN_PK;
  for (const officialChain of chainList) {
    try {
      chainConfig = await getChainConfig(officialChain, {
        userSignKeyFile: values.userSignKeyFile,
        userSignCrtFile: values.userSignCrtFile,
        userPublicKeyFile: values.userPublicKeyFile,
        orgId: values.orgId,
      });
      okChain = officialChain;
      break;
    } catch (e) {
      console.error(e);
    }
  }
  if (chainConfig !== null) {
    return await chainStorageUtils.updateChain(okChain.chainId, {
      ...okChain,
      version: chainConfig.version,
      enableGas: chainConfig.accountConfig.enableGas,
    });
  }
}

export const isOfficialChain = (chain: Chain) => {
  if (settingStoreUtils.getDebug()) {
    return false;
  }
  return (
    OFFICIAL_CHAIN_CERT.some((item) => item.chainId === chain.chainId) ||
    OFFICIAL_CHAIN_PK.some((item) => item.chainId === chain.chainId)
  );
};

export const isOfficialChainPK = (chain: Chain) => OFFICIAL_CHAIN_PK.some((item) => item.chainId === chain.chainId);
const checkUpdateVersion = '1.4.0';
export const checkUpdateExpiredOfficialChainData = async ({
  chains,
  selectedChain,
}: {
  chains: Chain[];
  selectedChain: Chain;
}) => {
  // 如果插件检测更新版本 与 当前保存的信息一致，则不检查更新
  const currentCheckUpdateVersion = await chainStorageUtils.getData('CHECK_UPDATE_VERSION');
  console.debug('checkUpdateExpiredOfficialChainData', currentCheckUpdateVersion, checkUpdateVersion);
  if (currentCheckUpdateVersion === checkUpdateVersion) {
    return {
      correctChains: chains,
      correctSelectedChain: selectedChain,
    };
  }

  const setting = await chainStorageUtils.getSetting();
  // 如果有过期代理配置
  if (setting.proxyHostname === expiredProxyServerURL || setting.proxyHostnameTls === expiredProxyServerURL2) {
    await chainStorageUtils.setSetting({
      ...setting,
      proxyHostname: CHAIN_MAKER.proxyServerURL,
      proxyHostnameTls: CHAIN_MAKER.proxyServerURL2,
    });
  }
  // 如果有个过期测试链更新，
  let selectedChainExpired = false;
  let hasExpiredOfficialChain = false;
  let correctSelectedChain = selectedChain;
  const correctChains: Chain[] = chains.map((ele) => {
    // 目前测试链只有cert，项目未进行可扩展设计。 添加pk链时需要注意扩展
    if (isOfficialChain(ele)) {
      const officialChain = { ...ele };
      // 如果测试链代理地址为老地址，则更新
      hasExpiredOfficialChain = officialChain.proxyURL === expiredProxyServerURL2;
      if (hasExpiredOfficialChain) {
        // 测试链纠正
        officialChain.proxyURL = CHAIN_MAKER.proxyServerURL2;
        // 选中链纠正
        if (correctSelectedChain.chainId === officialChain.chainId) {
          correctSelectedChain = officialChain;
          selectedChainExpired = true;
        }
      }

      // const chainList = ele.accountMode === ACCOUNT_MODE.CERT ? OFFICIAL_CHAIN_CERT : OFFICIAL_CHAIN_PK;
      // TODO: 待连节点更新后需要更新
      // 如果node不在onlien配置中=>过期，赋值[0]nodeIp
      // hasExpiredOfficialChain = !chainList.some((config) => config.nodeIp === ele.nodeIp);
      // if (hasExpiredOfficialChain) {
      //   officialChain.nodeIp = chainList[0].nodeIp;
      //   officialChain.proxyURL = CHAIN_MAKER.proxyServerURL2;
      //   // 选中链纠正
      //   if (correctSelectedChain.chainId === officialChain.chainId) {
      //     correctSelectedChain = officialChain;
      //     selectedChainExpired = true;
      //   }
      // }

      return officialChain;
    }
    return ele;
  });

  if (hasExpiredOfficialChain) {
    // 更新链列表
    await chainStorageUtils.setChains(correctChains);
    // 如果选中链是测试链，更新选中链
    if (selectedChainExpired) {
      await chainStorageUtils.setSelectedChain(correctSelectedChain);
    }
  }
  chainStorageUtils.setData('CHECK_UPDATE_VERSION', checkUpdateVersion, false);
  return { correctChains, correctSelectedChain };
};
