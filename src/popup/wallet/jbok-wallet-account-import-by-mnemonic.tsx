import React, { useCallback, useMemo, useState } from 'react';
import { DetailPage } from '../../utils/common';
import { Chain } from '../../utils/interface';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import chainmakerWalletJSSDK from 'chainmaker-wallet-jssdk';
import { message } from 'tea-component';
import { createPemFile } from '../../utils/utils';
import chainStorageUtils from '../../utils/storage';
import { useChainStore } from '../popup';
const { hdWallet, tools } = chainmakerWalletJSSDK;
// TODO:非确定性钱包-通过助记词导入链账户
// chain
function JbokWalletAccountImportByMnemonic() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentAccount, setCurrentAccount } = useChainStore();
  const { chain } = location.state as {
    chain: Chain;
  };
  const back = useMemo(
    () => ({
      url: '/wallet/jbok-wallet-detail',
      state: {
        chain,
      },
    }),
    [chain],
  );
  const {
    control,
    reset,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      accountName: '',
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
  // 验证
  const checkAccountName = useCallback(() => {
    const { accountName } = getValues();
    let flag = true;
    // TODO:验证账户名称缺失
    if (accountName.trim().length === 0) {
      message.error({
        content: '钱包备注名不可为空',
      });
      flag = false;
    }
    return flag;
  }, []);
  // 创建账户 保存本地
  const createAccountAndSaveDb = useCallback(async () => {
    let { accountName } = getValues();
    accountName = accountName.trim();
    const { pri, pub } = hdWallet.deriveKeyPairByIndex(mnemonic, 0);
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
    };
    await chainStorageUtils.addChainAccount(chain.chainId, account);
    if (!currentAccount) {
      const current = await chainStorageUtils.setCurrentAccount(account.address);
      setCurrentAccount(current);
    }
  }, [mnemonic, currentAccount]);
  // 点击确认导入
  const handleConfirm = useCallback(async () => {
    const accountNameValid = checkAccountName();
    if (accountNameValid) {
      const mnemonicValid = checkMnemonicValid();
      if (mnemonicValid) {
        await createAccountAndSaveDb();
        navigate(back.url, {
          state: back.state,
        });
      }
    }
  }, [back]);
  return (
    <DetailPage
      title={'导入链账户'}
      backUrl={back.url}
      backState={back.state}
      className="jbok-wallet-account-import-by-mnemonic"
    >
      <div>通过助记词导入链账户</div>
    </DetailPage>
  );
}
export default JbokWalletAccountImportByMnemonic;
