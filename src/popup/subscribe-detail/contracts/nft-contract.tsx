/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Chain } from '../../../utils/interface';
import { DetailPage, ReadonlyFormItem } from '../../../utils/common';
import { Form, Status, Text } from 'tea-component';

import { FixedSizeList } from 'react-window';
import { formatDate, invokeContract, queryNFTList } from '../../../utils/utils';
import { contractStoreUtils, SubscribeContractItem } from '../../../utils/storage';
import { useWatch } from 'react-hook-form';
import { useAccounts } from '../../../utils/hooks';
import { useChainStore } from '../../popup';
import { NFTImage } from '../../../components/nft-image';



const Row = ({item,contractInfo}) => {
  const navigate = useNavigate();
  return <div className="tea-mb-3n"  onClick={()=>navigate("/subscribe-contract/transaction-detail", {
    state:{
      metadata:item,
      contractInfo
    } 
  })}>
    <div className={'flex meta-layout'}>
        <NFTImage url={item.seriesUrl} />
    </div>
    <div className={'flex meta-layout tea-mt-2n'}>
        <Text theme="strong">{item.seriesName}</Text>
    </div>
       
  </div>;
  }
  
 
  export function NftContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [NFTList, setNFTList] = useState([]);
  const [loading, setLoading] = useState(true);
  const {contractName } = contractInfo
  const { selectedChain, currentAccount } = useChainStore();
  const accountId = currentAccount?.address;
  const chainId = selectedChain?.chainId
  

  useEffect(()=>{
      // 查询tokens
      if(!accountId) return
      // 添加缓存数据
      contractStoreUtils.getContractNFT({chainId, accountId, contractName}).then(NFTList=>setNFTList(NFTList));
      // 查询更新数据
      queryNFTList({
        chainId:selectedChain.chainId,
        account:currentAccount,
        contractName:contractName
      }).then(NFTList=>{
        setLoading(false);
        setNFTList(NFTList)
      }).catch(error=>{
        setLoading(false);
      })
  },[loading])
  return <DetailPage title={"合约详情"} backUrl={'/'}>
  {
    !NFTList || NFTList.length === 0 ? <Status
      icon={loading?'loading':'blank'}
      size={'l'}
      title={loading?'加载中...':'暂无相关记录'}
    />
    : <div className="nft-list">
      {
        NFTList.map((item,index) => <Row key={index} item={item} contractInfo={contractInfo}/>)
      }
    </div>
  }
  </DetailPage>;
}




