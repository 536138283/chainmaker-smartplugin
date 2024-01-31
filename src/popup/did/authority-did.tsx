/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Button } from 'tea-component';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChainMakerRequest, DidAuthorityParams } from '../../event-page';
import { accountSign } from '../../utils/utils';
import { useChainStore } from '../popup';
import chainStorageUtils, { DidItem } from '../../utils/storage';
import { getNowSeconds, sendMessageToContentScript } from '../../utils/tools';
import { toHex } from '../../../web-sdk/glue';
import DidListComponent from './did-list';
import { verifyNonce } from '../../services/did';

function DidAuthority() {
  const location = useLocation();
  const authRequest = location.state as ChainMakerRequest<DidAuthorityParams, 'openDidAuthority'>;
  const navigate = useNavigate();

  const { chainId, appId, nonce, did } = authRequest?.body || {
    chainId: 'chainmaker_pk',
    appId: '123',
    nonce: 123123,
  };
  const { currentTab } = useChainStore();

  const [loading, setLoading] = useState(false);
  const [didDocList, setDidDocList] = useState<DidItem[]>([]);
  const [activeDid, setActiveDid] = useState(did);

  useEffect(() => {
    // chainStorageUtils.getChainAccounts(chainId);
    if (!chainId || !nonce || !appId) {
      const msg = `缺少参数,chainId:${chainId},nonce:${nonce},appId:${appId},`;
      navigate('/', {
        state: {
          alert: msg,
        },
      });
      sendMessage({
        code: 2,
        res: msg,
      });
      return;
    }
    (async () => {
      const docList = await chainStorageUtils.getDidDocumentList({ chainId });
      if (docList) {
        setDidDocList(docList);
      }
      // 是否实时同步数据？
      // const didList = getChainsDidList({ chainId });
    })();
  }, [chainId, did, appId, nonce]);

  const sendMessage = useCallback(
    (info) => {
      sendMessageToContentScript({
        operation: authRequest.operation,
        ticket: authRequest.ticket,
        data: {
          status: 'done',
          timestamp: getNowSeconds(),
          info,
        },
      });
    },
    [authRequest],
  );
  const onSubmit = useCallback(() => {
    if (activeDid) {
      (async () => {
        try {
          setLoading(true);
          const currentDoc = didDocList.find((doc) => doc.id === activeDid);
          const currentAccount = await chainStorageUtils.getChainAccountByAddress(
            chainId,
            currentDoc.accounts[0].address,
          );
          const result = await verifyNonce({
            nonce,
            appId,
            account: currentAccount,
          });
          if (!result) {
            throw new Error('随机数验证失败');
          }
          // 兼容老版本
          sendMessage({
            code: 0,
            res: {
              did,
              sign: await accountSign({
                account: currentAccount,
                hexStr: toHex(`${nonce}`),
              }),
            },
          });

          navigate('/');
        } catch (e) {
          console.warn('openAccountSignature error:', e);
          sendMessage({
            code: 2,
            res: `插件异常退出:${e.message}`,
          });
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [authRequest, activeDid]);

  const backToHome = useCallback(() => {
    navigate('/');
  }, []);

  const onCancel = useCallback(() => {
    sendMessage({
      code: 1,
      res: '插件取消验签',
    });
    backToHome();
  }, [authRequest]);

  return (
    <div className={''}>
      <div className="page-title">请求授权DID登录</div>
      <div className="current-web-info">
        <img src={currentTab?.favIconUrl} />
        <div className="current-web-addr">{currentTab?.host}</div>
      </div>
      <p>申请授权使用DID登录，授权后将使用所选定的账户登录该DAPP应用。</p>
      <DidListComponent didDocList={didDocList} activeDid={activeDid} setActiveDid={setActiveDid} />
      <div className={'flex-grow'} />
      <footer className="flex-space-between">
        <div className="connect-concel connect-bt" onClick={onCancel}>
          取消
        </div>
        <Button
          type={'primary'}
          className="connect-sub connect-bt"
          disabled={!activeDid}
          onClick={onSubmit}
          loading={loading}
        >
          确定登录
        </Button>
      </footer>
    </div>
  );
}

export default DidAuthority;
