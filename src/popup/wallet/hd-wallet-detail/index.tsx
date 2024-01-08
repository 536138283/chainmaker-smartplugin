import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useChainStore } from '../../popup';
import chainStorageUtils from '../../../utils/storage';
import { Account, Chain, Wallet } from '../../../utils/interface';
import { DetailPage, VerifyPasswordModal } from '../../../utils/common';
import chainmakerWalletJSSDK from 'chainmaker-wallet-jssdk';
import { createPemFile, zero } from '../../../utils/utils';
import './index.less';
import { WalletAccountList } from '../../../components/wallet-account-list';
import { Button, message } from 'tea-component';
const { HdWallet, tools } = chainmakerWalletJSSDK;
const hdWallet = new HdWallet('sm2p256v1');
// 确定性钱包-钱包详情
// 接收参数：chain wallet
function HdWalletDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const hdWalletDetailRef = useRef();
  const { wallet, chain } = location.state as {
    chain: Chain;
    wallet: Wallet;
  };
  const { currentAccount, setCurrentAccount } = useChainStore();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const verifyPaaswordRef = useRef();
  // 点击查看助记词
  const handleMnemonicDetail = useCallback(() => {
    navigate(`/wallet/hd-wallet-mnemonic-detail`, {
      state: {
        wallet,
        chain,
      },
    });
  }, [wallet]);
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
      const account: Account = {
        userSignKeyFile,
        userPublicKeyFile,
        name: accountName,
        crtName: null,
        address,
        walletId: id,
        walletIndex,
      };
      const existAccount = await chainStorageUtils.checkChainAccountExist(chain.chainId, account);
      if (existAccount) {
        // 钱包内创建链账户，发现重复了
        // TODO:产品逻辑缺失
      } else {
        await chainStorageUtils.addChainAccount(chain.chainId, account);
        const newAccounts = await chainStorageUtils.getChainAccounts(chain.chainId, 'hd', wallet.id);
        setAccounts(newAccounts);
        if (!currentAccount) {
          const current = await chainStorageUtils.setCurrentAccount(account.address);
          setCurrentAccount(current);
        }
        message.success({ content: '新建成功' });
        if (hdWalletDetailRef.current) {
          // @ts-ignore
          hdWalletDetailRef.current?.scrollToBottom?.();
        }

        setLoading(false);
      }
    } catch (error) {
      console.debug(error);
      setLoading(false);
    }
  }, [wallet, chain, accounts, hdWalletDetailRef]);

  useEffect(() => {
    if (chain?.chainId) {
      chainStorageUtils.getChainAccounts(chain.chainId, 'hd', wallet.id).then((accunts) => {
        setAccounts(accunts);
      });
    }
  }, [chain]);

  return (
    <>
      <DetailPage title={'钱包详情'} backUrl={'/accounts'} className="hd-wallet-detail" ref={hdWalletDetailRef}>
        <div
          className="hd-wallet-mnemonic-entry"
          onClick={() => {
            // @ts-ignore
            verifyPaaswordRef.current.show({
              confirm: () => {
                console.log('123');
                handleMnemonicDetail();
                console.log('321');
              },
            });
          }}
        >
          <div className="mnemonic-icon">
            <img
              src="https://zxchain-wallet-1258344699.cos.ap-nanjing.myqcloud.com/metabox-app-packages/1024x1024.png?imageMogr2/thumbnail/100x100"
              alt=""
            />
          </div>
          <div className="text">查看钱包助记词</div>
          <div className="arrow-icon">
            <img
              src="https://zxchain-wallet-1258344699.cos.ap-nanjing.myqcloud.com/metabox-app-packages/1024x1024.png?imageMogr2/thumbnail/100x100"
              alt=""
            />
          </div>
        </div>
        <WalletAccountList
          accounts={accounts}
          mode="public"
          onDetail={(account) => {
            // @ts-ignore
            verifyPaaswordRef.current.show({
              confirm: () => {
                handleAccountDetail(account);
              },
            });
          }}
        />
      </DetailPage>
      <footer className="hd-wallet-detail-footer">
        <Button
          onClick={() => {
            handleCreateAccount();
          }}
          type={'primary'}
          className={'btn-lg'}
          loading={loading}
        >
          新增链账户
        </Button>
      </footer>
      <VerifyPasswordModal ref={verifyPaaswordRef} />
    </>
  );
}

export default HdWalletDetail;
