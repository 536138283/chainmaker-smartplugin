import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useChainStore } from '../popup';
import chainStorageUtils from '../../utils/storage';
import { Account, Chain, Wallet } from '../../utils/interface';
import { DetailPage } from '../../utils/common';
import chainmakerWalletJSSDK from 'chainmaker-wallet-jssdk';
import { createPemFile, zero } from '../../utils/utils';
const { HdWallet, tools } = chainmakerWalletJSSDK;
const hdWallet = new HdWallet('sm2p256v1');
// TODO:确定性钱包-钱包详情
// 接收参数：chain wallet
function HdWalletDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { wallet, chain } = location.state as {
    chain: Chain;
    wallet: Wallet;
  };
  const { currentAccount, setCurrentAccount } = useChainStore();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  // 点击查看助记词
  const handleMnemonicDetail = useCallback(() => {
    navigate(`/wallet/hd-wallet-mnemonic-detail`, {
      state: {
        wallet,
        chain,
      },
    });
  }, [wallet]);
  // 点击修改账户名称
  const handleModifyAccountName = useCallback((account: Account) => {
    console.log(account);
    // TODO:修改账户名称交互缺失
  }, []);

  // 点击查看账户详情
  const handleAccountDetail = useCallback(
    (account: Account) => {
      navigate(`/wallet/wallet-account-detail`, {
        state: {
          account,
          wallet,
          chain,
        },
      });
    },
    [location],
  );
  // 新建链账户
  const handleCreateAccount = useCallback(async () => {
    if (!chain || !wallet) {
      return;
    }
    setLoading(true);
    try {
      let walletIndex: number;
      if (accounts.length) {
        walletIndex = accounts[accounts.length - 1].walletIndex + 1;
      } else {
        walletIndex = 0;
      }
      const { name, mnemonic, id } = wallet;
      const { pri, pub } = hdWallet.deriveKeyPairByIndex(mnemonic, walletIndex);
      const accountName = `${name}${zero(walletIndex + 1)}`;
      const address = tools.handler.pubKey2Address(pub);
      const userSignKeyName = `${accountName}.sign.key`;
      const userPublicKeyName = `${accountName}.public.pem`;
      const priFile = createPemFile(pri, userSignKeyName);
      const pubFile = createPemFile(pub, userPublicKeyName, 'application/x-x509-ca-cert');
      const [userSignKeyFile, userPublicKeyFile] = await chainStorageUtils.uploadFiles([priFile, pubFile]);
      const account = {
        userSignKeyFile,
        userPublicKeyFile,
        name: accountName,
        crtName: null,
        address,
        walletId: id,
        walletIndex,
      };
      await chainStorageUtils.addChainAccount(chain.chainId, account);
      const newAccounts = await chainStorageUtils.getChainAccounts(chain.chainId, 'hd', wallet.id);
      setAccounts(newAccounts);
      if (!currentAccount) {
        const current = await chainStorageUtils.setCurrentAccount(account.address);
        setCurrentAccount(current);
      }
      setLoading(false);
    } catch (error) {
      console.debug(error);
      setLoading(false);
    }
  }, [wallet, chain, accounts]);

  useEffect(() => {
    if (chain?.chainId) {
      chainStorageUtils.getChainAccounts(chain.chainId, 'hd', wallet.id).then((accunts) => {
        setAccounts(accunts);
      });
    }
  }, [chain]);

  return (
    <DetailPage title={'钱包详情'} backUrl={'/accounts'} className="hd-wallet-detail">
      <div>hd钱包详情</div>
    </DetailPage>
  );
}

export default HdWalletDetail;
