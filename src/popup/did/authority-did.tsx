/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from 'tea-component';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChainMakerRequest, DidAuthorityParams } from '../../event-page';
import { accountSign } from '../../utils/utils';
import { useChainStore } from '../popup';
import chainStorageUtils, { DidItem } from '../../utils/storage';
import { getNowSeconds, sendMessageToContentScript } from '../../utils/tools';
import { toHex } from '../../../web-sdk/glue';
import DidListComponent from './did-list';
import { createVPParems, verifyNonce } from '../../services/did';

const dfVP = JSON.stringify({
  '@context': ['https://www.w3.org/2018/credentials/v1', 'https://www.w3.org/2018/credentials/examples/v1'],
  expirationDate: '2024-03-12T14:32:30+08:00',
  extend: {
    appId: 'd69265b4-f773-48c9-801b-085aafc1fcb7',
  },
  id: 'b1d7618a5a76479d99194fec3d2f712d',
  presentationUsage: 'VerificationAuthorityLegitimacy',
  proof: {
    created: '2024-03-12T14:22:30+08:00',
    proofPurpose: 'assertionMethod',
    proofValue: 'MEYCIQDoUYbQC7R0gNdWk9HuU+sMsRFltGuXPJMt9J46Jc3pAQIhAMMtNuquqZDcZ1FYOYYXaxybVTflXRoovH1d62Rn7YAm',
    type: 'SM2Signature',
    verificationMethod: 'did:cnbn:cnbn#key-1',
  },
  timestamp: '2024-03-12T14:22:30+08:00',
  type: 'VerifiablePresentation',
  verifier: 'did:cnbn:cnbn',
});
function DidAuthority() {
  const location = useLocation();
  const authRequest = location.state as ChainMakerRequest<DidAuthorityParams, 'openDidAuthority'>;
  const navigate = useNavigate();

  const {
    chainId,
    appId,
    vp = dfVP,
    did,
    verifier,
  } = authRequest?.body || {
    chainId: 'chainmaker_pk',
    appId: '123',
    nonce: '123123',
  };
  const { currentTab } = useChainStore();

  const [loading, setLoading] = useState(false);
  const [didDocList, setDidDocList] = useState<DidItem[]>([]);
  const [activeDid, setActiveDid] = useState(did);

  useEffect(() => {
    // chainStorageUtils.getChainAccounts(chainId);
    if (!chainId || !vp) {
      const msg = `缺少参数,chainId:${chainId},vp:${vp}`;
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
  }, [chainId, did, verifier, vp]);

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
          const accounts = await chainStorageUtils.getChainAccounts(chainId);
          const currentDoc = didDocList.find((doc) => doc.id === activeDid);
          // TODO: 获取所有账号，对比address

          const currentAccount = accounts.find((account) =>
            currentDoc.accounts.some(({ address }) => address === account.address),
          );

          const result = await verifyNonce({
            vp,
          });
          if (!result) {
            throw new Error('随机数验证失败');
          }
          // 兼容老版本
          sendMessage({
            code: 0,
            res: {
              did: activeDid,
              vp: await createVPParems({
                verifier,
                did: activeDid,
                account: currentAccount,
                verificationMethod: currentDoc.accounts[0].id,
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
