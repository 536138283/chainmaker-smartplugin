/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../../../utils/interface';
import { DetailPage, ReadonlyFormItem } from '../../../utils/common';
import { Form, Status, Text } from 'tea-component';

import { FixedSizeList } from 'react-window';
import { formatDate } from '../../../utils/utils';
import { contractStoreUtils, SubscribeContractItem } from '../../../utils/storage';
import { useChainStore } from '../../popup';
import { useAccounts } from '../../../utils/hooks';
import { TxsItem } from '../../../components/txs-item';



const Row = (logs, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const item = logs[index];
    console.log(logs, contract)
    return <div key={index} style={style}>
      <TxsItem {...item} {...contract} />
    </div>;
  });
  
 
  export function OtherContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [txList, setTxsList] = useState([]);
  const {contractName} = contractInfo
  const selectedChain = useChainStore(state => state.selectedChain);
  const account = useAccounts(selectedChain?.chainId)[0];
  const accountId = account?.address;
  
  useEffect(()=>{
    if(!accountId) return;
    contractStoreUtils.getContractTxs({
        contractName,
        accountId,
    }).then((res) =>{
      console.log(res)
        setTxsList(res)
    })
  },[accountId, contractName])
  console.log(txList)
  return <DetailPage title={contractName} backUrl={'/'}>
 
    <div className="tx-list">
    {
        txList.length === 0 ? <Status
            icon={'blank'}
            size={'l'}
            title={'暂无交易记录'}
          />
          : <FixedSizeList 
            height={430}
            itemCount={txList.length}
            itemSize={77}
            width={'100%'}
            className={'txlogs-vtable'}>
            {Row(txList, contractInfo)}
          </FixedSizeList>
      }
       
    </div>
  </DetailPage>;
}




