/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DetailPage, CancelSubscribe } from '../../../utils/common';
import { Status } from 'tea-component';
import { SubscribeContractItem } from '../../../utils/storage';
import { useChainStore } from '../../popup';
import { isOfficialChainPK } from '../../../utils/official-chain';
import { getiIdentityData, IdentityData, IdentityLevel } from '../../../services/identity';

import './cmid-contract.less';

export function CMIDContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem & { balance: string };
  const { contractName } = contractInfo;
  const [indentityData, setIndentityData] = useState<IdentityData>();
  const [loading, setLoading] = useState(true);
  const { selectedChain, currentAccount } = useChainStore();
  const accountId = currentAccount?.address;
  const chainId = selectedChain?.chainId;
  const disableCancel = isOfficialChainPK(selectedChain);

  useEffect(() => {
    // 查询合约余额
    if (!accountId) return;
    getiIdentityData({ account: currentAccount, chainId, contractName }).then((res: IdentityData) => {
      setIndentityData(res);
      setLoading(false);
    });
  }, [accountId, contractName]);

  const isAuth = indentityData && indentityData?.level !== IdentityLevel.UN_AUTH;
  const blankText = indentityData?.level === IdentityLevel.UN_AUTH ? '当前链账户尚未通过认证' : '暂无相关记录';
  return (
    <DetailPage title={'合约详情'} className="free-width" backUrl={'/'}>
      {isAuth ? (
        <div className="indentity-card">
          <p className="indentity-title">身份认证</p>
          <p>链账户地址：</p>
          <p>{accountId}</p>
          <p>已通过{indentityData.text}</p>
          <div className="indentity-card-footer">
            <p>{indentityData.orgId}</p>
            <p>{indentityData.time}</p>
          </div>
        </div>
      ) : (
        <Status
          icon={loading ? 'loading' : 'blank'}
          size={'l'}
          className="cancel-bold"
          title={loading ? '加载中...' : blankText}
        />
      )}

      {disableCancel ? null : <CancelSubscribe chainId={chainId} contractName={contractName}></CancelSubscribe>}
    </DetailPage>
  );
}
