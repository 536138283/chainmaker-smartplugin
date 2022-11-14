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



const Row = (list, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
  const item = list[index];
  const navigate = useNavigate();
  return <div key={index} style={style} onClick={()=>navigate("/transaction-detail", {
    state: item
  })}>

    <div className={'flex meta-layout'}>
        <NFTImage url={item.url} />
    </div>
    <div className={'flex meta-layout'}>
      <div>
        <Text theme="strong">nftName:{item.nftName}</Text>
      </div>
      <div>
        {
          formatDate(new Date(item.timestamp * 1000))
        }
      </div>
    </div>
       
  </div>;
  });
  
 
  export function NftContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [NFTList, setNFTList] = useState([]);
  const {contractName } = contractInfo
  const { selectedChain, currentAccount } = useChainStore();
  const accountId = currentAccount?.address;


 

  useEffect(()=>{
      // 查询tokens
      if(!accountId) return
       queryNFTList({
        chainId:selectedChain.chainId,
        account:currentAccount,
        contractName:contractName
      }).then(NFTList=>{
        setNFTList(NFTList)
      })
  },[])
 
  return <DetailPage title={contractName} backUrl={'/'}>
 
    <div className="nft-list">
    {
        NFTList.length === 0 ? <Status
            icon={'blank'}
            size={'l'}
            title={'暂无转账记录'}
          />
          : <FixedSizeList 
            height={430}
            itemCount={NFTList.length}
            itemSize={132}
            width={'100%'}
            className={'txlogs-vtable'}>
            {Row(NFTList, contractInfo)}
          </FixedSizeList>
      }
       
    </div>
  </DetailPage>;
}




