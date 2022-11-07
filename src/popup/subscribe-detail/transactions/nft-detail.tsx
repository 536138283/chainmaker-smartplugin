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
import { contractStoreUtils, FTTxItem, NFTTxItem } from '../../../utils/storage';
import { useChainStore } from '../../popup';
import { NFTImage } from '../../../components/nft-image';

  export function NftDetailPage() {
  const location = useLocation();
  const transactionInfo = location.state as NFTTxItem 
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
    auther,
    productName,
    productUrl,
    productDesc,
    productHash,
    orgName,
  } = transactionInfo
  
  return <DetailPage title="详情" backUrl={'/subscribe-contract/contract-detail'}>
     <div >
        <NFTImage url={productUrl} />
        <ReadonlyFormItem label="作品名称" text={productName} theme={'transparent'}/>
        <ReadonlyFormItem label="作者名" text={auther} theme={'transparent'}/>
        <ReadonlyFormItem label="作品URL" text={productUrl} theme={'transparent'}/>
        <ReadonlyFormItem label="作品描述" text={productDesc} theme={'transparent'}/>

        <ReadonlyFormItem label="发起用户" text={from} theme={'transparent'}/>
        <ReadonlyFormItem label="接收用户" text={to} theme={'transparent'}/>
        <ReadonlyFormItem label="交易id" text={txId} theme={'transparent'}/>
        <ReadonlyFormItem label="区块" text={String(height)} theme={'transparent'}/>
        <ReadonlyFormItem label="交易时间" text={formatDate(new Date(timestamp * 1000))} theme={'transparent'}/>
    </div>

  </DetailPage>;
}




