/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, {  useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DetailPage, ReadonlyFormItem } from '../../../utils/common';
import {  Text } from 'tea-component';
import { formatDate } from '../../../utils/utils';
import { contractStoreUtils, FTTxItem } from '../../../utils/storage';
import { useChainStore } from '../../popup';

  export function FtDetailPage() {
  const location = useLocation();
  const transactionInfo = location.state as FTTxItem 
  const [txList, setTxsList] = useState([]);
  const {
    txId,
    method,
    txType,
    timestamp,
    from,
    to,
    amount,
    height,
    sum
  } = transactionInfo
  
  return <DetailPage title="详情" backUrl={'/subscribe-contract/contract-detail'}>
    <div className="contract-header">
      <Text theme={txType === "+" ? 'success' : 'danger'}>
        {txType} {sum||"123456.1234"}
      </Text>
      <div>  {txType === "+" ? '转入' : '转出'}</div> 
    </div>
    <div className="tx-detail">
      <ReadonlyFormItem label="发起用户" text={from} theme={'transparent'}/>
      <ReadonlyFormItem label="接收用户" text={to} theme={'transparent'}/>
      <ReadonlyFormItem label="交易id" text={txId} theme={'transparent'}/>
      <ReadonlyFormItem label="区块" text={String(height)} theme={'transparent'}/>
      <ReadonlyFormItem label="交易时间" text={formatDate(new Date(timestamp * 1000))} theme={'transparent'}/>
    </div>

  </DetailPage>;
}




