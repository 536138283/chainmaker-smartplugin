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
import { formatDate, queryNFTNewestTxs } from '../../../utils/utils';
import { ContractNFTItem, contractStoreUtils, ContractTxItem, NFTMetaData, SubscribeContractItem } from '../../../utils/storage';
import { useChainStore } from '../../popup';
import { NFTImage } from '../../../components/nft-image';
import { TextInfo, TextInfoItem } from '../../../components/text-info';

  export function NftDetailPage() {

  
  const location = useLocation();
  const { metadata, contractInfo} = location.state as  { contractInfo :SubscribeContractItem, metadata: ContractNFTItem}
  const [NFTTxsInfo, setNFTTxsInfo] = useState({});
  const { selectedChain, currentAccount } = useChainStore();
  const accountId = currentAccount?.address;

  const {
    auther,
    orgName,
    seriesName,
    seriesDesc,
    seriesUrl,
    seriesHash,
    tokenId,
  } = metadata
  const {
    From:from,
    To:to,
    TxId:txId,
    BlockHeight:height,
    Timestamp:timestamp
  } = NFTTxsInfo as any

  useEffect(() => {
    if(!accountId) return
    queryNFTNewestTxs({
      chainId:selectedChain.chainId,
      account:currentAccount,
      contractName:contractInfo.contractName,
      tokenId,
   }).then((txsInfo) =>{
      setNFTTxsInfo(txsInfo)
   });
    
  },[tokenId])

  const detailInfo:TextInfoItem[] = [
    {
     label:"作品名称",value:seriesName
    },
    {
     label:"作者名",value:auther,
    },
    {
     label:"发行组织",value:orgName, 
    }, 
    {
     label:"作品URL",value:seriesUrl
    },
    {
      label:"作品描述",value:seriesDesc
     },
     {
      label:"作品hash",value:seriesHash
     },
     {
      label:"发起用户",value:from,
     },
     {
      label:"接收用户",value:to
     }, 
     {
      label:"交易id",value:txId, copyable:true
     },
     {
      label:"区块",value:String(height)
     }, 
    {
     label:"交易时间",value:formatDate(new Date(timestamp * 1000), 'YYYY-MM-DD HH:mm:ss')
    }
     
   ]
  return <DetailPage title="详情" backUrl={'/subscribe-contract/contract-detail'} backState={contractInfo}>
     <div >
        <NFTImage url={seriesUrl} />
        <TextInfo sourceData={detailInfo} />
    </div>

  </DetailPage>;
}




