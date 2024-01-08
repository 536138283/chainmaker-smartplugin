import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Chain, Wallet } from '../../utils/interface';
import { useLocation } from 'react-router-dom';
import { DetailPage } from '../../utils/common';
import { copyToClipboard } from '../../utils/utils';
// TODO:确定性钱包-助记词详情
// 接收参数：wallet chain
function HdWalletMnemonicDetail() {
  const location = useLocation();
  const { wallet, chain } = location.state as {
    wallet: Wallet;
    chain: Chain;
  };
  const back = useMemo(
    () => ({
      url: '/wallet/hd-wallet-detail',
      state: { wallet, chain },
    }),
    [wallet, chain],
  );
  const [mnemonic, setMnemonic] = useState('');
  const [mnemonicArr, setMnemonicArr] = useState<string[]>([]);
  // 复制
  const handleCopy = useCallback(() => {
    copyToClipboard(mnemonic);
  }, [mnemonic]);
  useEffect(() => {
    if (wallet) {
      setMnemonic(wallet.mnemonic);
      setMnemonicArr(wallet.mnemonic.split(' '));
    }
  }, [wallet]);
  return (
    <DetailPage title={'助记词详情'} backUrl={back.url} backState={back.state} className="hd-wallet-mnemonic-detail">
      <div>助记词详情</div>
    </DetailPage>
  );
}
export default HdWalletMnemonicDetail;
