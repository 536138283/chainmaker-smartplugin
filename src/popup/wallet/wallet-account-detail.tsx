import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DetailPage } from '../../utils/common';
import { useLocation } from 'react-router-dom';
import { Account, Chain, Wallet } from '../../utils/interface';
import chainStorageUtils from '../../utils/storage';
import { file2Txt } from '../../../web-sdk/glue';
import { message } from 'tea-component';
import { downloadFile } from '../../utils/utils';
// TODO:确定性非确定性共用-链账户详情页面
// 接收参数：account chain wallet?
function WalletAccountDetail() {
  const location = useLocation();
  const { account, chain, wallet } = location.state as {
    account: Account;
    chain: Chain;
    wallet?: Wallet;
  };
  const back = useMemo(() => {
    const url = wallet ? '/wallet/hd-wallet-detail' : '/wallet/jbok-wallet-detail';
    const state = wallet ? { wallet, chain } : { chain };
    return {
      url,
      state,
    };
  }, [wallet, chain]);

  const [keyPair, setKeyPair] = useState({
    pri: {
      pem: '',
      file: null,
    },
    pub: {
      pem: '',
      file: null,
    },
  });

  // 获取账户的 公私钥文本
  const getKeyPairByAccount = useCallback(async (account) => {
    try {
      const [signKeyFile, publicKeyFile] = await chainStorageUtils.getUploadFiles([
        account.userSignKeyFile,
        account.userPublicKeyFile,
      ]);

      const pri = await file2Txt(signKeyFile);
      const pub = await file2Txt(publicKeyFile);
      setKeyPair({
        pri: {
          pem: pri,
          file: signKeyFile,
        },
        pub: {
          pem: pub,
          file: publicKeyFile,
        },
      });
    } catch (error) {
      message.error({
        content: '链账户公私钥找不到',
      });
    }
  }, []);
  // 下载公私钥文件
  const downLoadPem = useCallback(
    (tag: 'pri' | 'pub') => {
      const pair = keyPair[tag];
      downloadFile(pair.file.name, pair.pem, pair.file.type);
    },
    [keyPair],
  );

  useEffect(() => {
    if (!account) return;
    getKeyPairByAccount(account);
  }, [account]);

  return (
    <DetailPage title={'链账户详情'} backUrl={back.url} backState={back.state} className="chain-account-detail">
      <div>链账户详情</div>
      <div
        onClick={() => {
          downLoadPem('pub');
        }}
      >
        下载公钥
      </div>
      <div
        onClick={() => {
          downLoadPem('pri');
        }}
      >
        下载私钥
      </div>
    </DetailPage>
  );
}
export default WalletAccountDetail;
