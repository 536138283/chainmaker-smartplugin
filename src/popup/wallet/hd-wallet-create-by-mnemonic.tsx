import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
// @ts-ignore
import chainmakerWalletJSSDK from 'chainmaker-wallet-jssdk';
import { copyToClipboard, createPemFile, shuffleArray, zero } from '../../utils/utils';
import { DetailPage } from '../../utils/common';
import { message } from 'tea-component';
import chainStorageUtils from '../../utils/storage';
import { useChainStore } from '../popup';
import { useLocation } from 'react-router-dom';
import { Chain } from '../../utils/interface';
const { hdWallet, tools } = chainmakerWalletJSSDK;

// TODO:确定性钱包-助记词创建新钱包
// 1.填写钱包备注
// 2.生成助记词
// 3.验证助记词
// 4.成功
function HdWalletCreateByMnemonic() {
  const location = useLocation();
  const { chain } = location.state as {
    chain: Chain;
  };
  const [step, setStep] = useState(1);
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
  const [shuffleMnemonicArr, setShuffleMnemonicArr] = useState([]);
  const [selectedMnemonic, setSelectedMnemonic] = useState([]);
  const [selectedMnemonicIndex, setSelectedMnemonicIndex] = useState([]);
  // 创建助记词
  const createMnemonic = useCallback(() => {
    const words = hdWallet.createMnemonics();
    const wordsArr = words.split(' ');
    setMnemonic(words);
    setMnemonicArr(wordsArr);
    setShuffleMnemonicArr(shuffleArray(wordsArr));
  }, []);
  // 复制
  const handleCopy = useCallback(() => {
    copyToClipboard(mnemonic);
  }, [mnemonic]);

  // 处理选中,记录选中的单词 和 乱序中对应的索引
  const handleSelect = useCallback((word: string, index: number) => {
    setSelectedMnemonic((state) => [...state, word]);
    setSelectedMnemonicIndex((state) => [...state, index]);
  }, []);

  // 处理删除，删除一个选中的单词 和 删除记录的乱序索引
  const handleDelete = useCallback((index) => {
    setSelectedMnemonicIndex((state) => {
      const arr = [...state];
      arr.splice(index, 1);
      return arr;
    });
    setSelectedMnemonic((state) => {
      const arr = [...state];
      arr.splice(index, 1);
      return arr;
    });
  }, []);
  // 验证是不是已经选中,传入乱序中的单词和索引
  const checkIsSelected = useCallback(
    (word, index) => selectedMnemonicIndex.indexOf(index) > -1 && selectedMnemonic.indexOf(word) > -1,
    [selectedMnemonicIndex, selectedMnemonic],
  );
  // 验证选择助记词是否有效
  const checkSelectedMnemonicValid = useCallback(() => {
    let flag = true;
    if (selectedMnemonic.length !== mnemonicArr.length) {
      flag = false;
    }
    const selectedMnemonicStr = selectedMnemonic.join(' ');
    if (selectedMnemonicStr !== mnemonic) {
      flag = false;
    }
    if (!flag) {
      message.error({
        content: '助记词不正确',
      });
    }
    return flag;
  }, [selectedMnemonic, mnemonicArr]);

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
    // TODO:验证钱包名逻辑缺失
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
      if (step === 1) {
        const walletNameValid = checkWalletNameValid();
        if (walletNameValid) {
          setStep(step + 1);
        }
        setLoading(false);
        return;
      }
      if (step === 2) {
        setStep(step + 1);
        setLoading(false);
        return;
      }
      if (step === 3) {
        const mnemonicValid = checkSelectedMnemonicValid();
        if (mnemonicValid) {
          const walletId = uuidv4();
          await createWalletAndSaveDb(walletId);
          await createAccountAndSaveDb(walletId, 0);
          setStep(step + 1);
        }
        setLoading(false);
        return;
      }
    } catch (error) {
      console.debug(error);
      setLoading(false);
    }
  }, [step, checkSelectedMnemonicValid, checkWalletNameValid, createWalletAndSaveDb, createAccountAndSaveDb]);

  return (
    <DetailPage title={'创建钱包'} backUrl={'/accounts'} className="hd-wallet-create-by-mnemonic">
      <div>创建钱包</div>
    </DetailPage>
  );
}

export default HdWalletCreateByMnemonic;
