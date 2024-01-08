import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
// @ts-ignore
import chainmakerWalletJSSDK from 'chainmaker-wallet-jssdk';
import { message } from 'tea-component';
import chainStorageUtils from '../../utils/storage';
import { useChainStore } from '../popup';
import { createPemFile, zero } from '../../utils/utils';
import { v4 as uuidv4 } from 'uuid';
import { useLocation, useNavigate } from 'react-router-dom';
import { DetailPage } from '../../utils/common';
import { Chain } from '../../utils/interface';
const { hdWallet, tools } = chainmakerWalletJSSDK;
// TODO:确定性钱包-助记词导入恢复钱包
// 1.导入助记词
// 2.成功
function HdWalletImportByMnemonic() {
  const navigate = useNavigate();
  const location = useLocation();
  const { chain } = location.state as {
    chain: Chain;
  };
  const [loading, setLoading] = useState(false);
  const { currentAccount, currentWallet, setCurrentAccount, setCurrentWallet } = useChainStore();
  const {
    control,
    reset,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      walletName: '',
    },
  });
  const [mnemonic, setMnemonic] = useState('');
  const [mnemonicArr, setMnemonicArr] = useState([]);

  // 验证助记词是否有效
  const checkMnemonicValid = useCallback(() => {
    let flag = true;
    if (mnemonicArr.length !== 12) {
      flag = false;
    }
    if (!hdWallet.validateMnemonic(mnemonic)) {
      flag = false;
    }
    if (!flag) {
      message.error({
        content: '无效助记词',
      });
    }
    return flag;
  }, [mnemonic, mnemonicArr]);
  const createWalletAndSaveDb = useCallback(
    async (walledId: string) => {
      const { walletName } = getValues();
      const wallet = {
        id: walledId,
        name: walletName.trim(),
        mnemonic,
      };
      await chainStorageUtils.addChainWallet(chain.chainId, wallet);
      if (!currentWallet) {
        const current = await chainStorageUtils.setCurrentWallet(walledId);
        setCurrentWallet(current);
      }
    },
    [mnemonic],
  );

  const createAccountAndSaveDb = useCallback(
    async (walletId: string, walletIndex: number) => {
      const { walletName } = getValues();
      const { pri, pub } = hdWallet.deriveKeyPairByIndex(mnemonic, walletIndex);
      const accountName = `${walletName.trim()}${zero(walletIndex + 1)}`;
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
        walletId,
        walletIndex,
      };
      await chainStorageUtils.addChainAccount(chain.chainId, account);
      if (!currentAccount) {
        const current = await chainStorageUtils.setCurrentAccount(account.address);
        setCurrentAccount(current);
      }
    },
    [mnemonic, currentAccount],
  );

  const checkWalletNameValid = useCallback(() => {
    const { walletName } = getValues();
    let flag = true;
    // TODO:验证钱包名缺失
    if (walletName.trim().length === 0) {
      message.error({
        content: '钱包备注名不可为空',
      });
      flag = false;
    }
    return flag;
  }, []);

  // 下一步
  const nextStep = useCallback(async () => {
    setLoading(true);
    try {
      const walletNameValid = checkWalletNameValid();
      if (walletNameValid) {
        const mnemonicValid = checkMnemonicValid();
        if (mnemonicValid) {
          const walletId = uuidv4();
          await createWalletAndSaveDb(walletId);
          await createAccountAndSaveDb(walletId, 0);
          navigate(`/wallet/hd-wallet-detail`, {
            state: {
              walletId,
            },
          });
        }
      }
      setLoading(false);
    } catch (error) {
      console.debug(error);
      setLoading(false);
    }
  }, [checkMnemonicValid, checkWalletNameValid, createWalletAndSaveDb, createAccountAndSaveDb]);

  // TODO:导入助记词的交互逻辑缺失

  return (
    <DetailPage title={'导入钱包'} backUrl={'/accounts'} className="hd-wallet-import-by-mnemonic">
      <div>导入钱包</div>
    </DetailPage>
  );
}

export default HdWalletImportByMnemonic;
