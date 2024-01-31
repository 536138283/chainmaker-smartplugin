/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Form, Select } from 'tea-component';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChainMakerRequest, VcAuthorityParams } from '../../event-page';
import { useChainStore } from '../popup';
import chainStorageUtils, { DidItem, VcItem } from '../../utils/storage';
import { getNowSeconds, sendMessageToContentScript } from '../../utils/tools';
import { getAuthVc, verifyNonce } from '../../services/did';

function DidAuthority() {
  const location = useLocation();
  const authRequest = location.state as ChainMakerRequest<VcAuthorityParams, 'openDidAuthority'>;
  const navigate = useNavigate();

  const { chainId, appId, nonce, did, templateId } = authRequest.body || {};
  const { currentTab } = useChainStore();

  const [loading, setLoading] = useState(false);
  const [didDocList, setDidDocList] = useState<DidItem[]>([]);
  const [selectedDid, setSelectedDid] = useState('');
  const [vcList, setVcList] = useState<VcItem[]>([]);
  const [selectedVcId, setSelectedVcId] = useState('');

  useEffect(() => {
    if (!selectedDid) return;
    (async () => {
      const vcList = await chainStorageUtils.getDidVCList({ did: selectedDid, chainId });
      setVcList(vcList);
    })();
  }, [selectedDid]);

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
    if (selectedDid && selectedVcId) {
      const selectedVc = vcList.find((vc) => vc.id === selectedVcId);
      (async () => {
        try {
          setLoading(true);
          const currentDoc = didDocList.find((doc) => doc.id === selectedDid);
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
            res: getAuthVc({
              vc: selectedVc,
              verifier: '',
              account: currentAccount,
            }),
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
  }, [authRequest, selectedDid, selectedVcId]);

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

  const didOptions = useMemo(
    () =>
      didDocList.map((doc) => ({
        text: (
          <div>
            <p>{doc.id}</p>
            <p>{doc.accounts}</p>
          </div>
        ),
        value: doc.id,
      })),
    [didDocList],
  );
  const vcOptions = useMemo(
    () =>
      vcList
        .filter((vc) => (templateId ? templateId === vc.template.id : true))
        .map((vc) => ({
          text: (
            <div>
              <p>{vc.credentialSubject.certificateName}</p>
            </div>
          ),
          value: vc.id,
        })),
    [vcList],
  );

  return (
    <div className={'signature'}>
      <div className="page-title">
        申请使用您的“<strong>DID数字身份</strong>”和“<strong>数字证书</strong>”信息，请确定是否授权。
      </div>
      <div className="current-web-info">
        <img src={currentTab?.favIconUrl} />
        <div className="current-web-addr">{currentTab?.host}</div>
      </div>

      <div>
        <Form>
          <Form.Item>
            <Select
              size="m"
              appearance="button"
              listWidth={360}
              listHeight={60}
              value={selectedDid}
              onChange={(value) => setSelectedDid(value)}
              options={didOptions}
            />
          </Form.Item>
          <Form.Item>
            <Select
              size="m"
              appearance="button"
              listWidth={360}
              listHeight={60}
              value={selectedVcId}
              onChange={(value) => setSelectedVcId(value)}
              options={vcOptions}
            />
          </Form.Item>
        </Form>
      </div>
      <div className={'flex-grow'} />
      <footer className="flex-space-between">
        <div className="connect-concel connect-bt" onClick={onCancel}>
          取消
        </div>
        <Button
          type={'primary'}
          className="connect-sub connect-bt"
          disabled={!selectedDid || !selectedVcId}
          onClick={onSubmit}
          loading={loading}
        >
          确定授权
        </Button>
      </footer>
    </div>
  );
}

export default DidAuthority;
