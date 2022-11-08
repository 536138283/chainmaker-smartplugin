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



const Row = (logs, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const item = logs[index];
    return <div key={index} style={style}>
      <div className={'txlogs-item'}>
        <div className={'flex meta-layout'}>
          <div >
            {item.method}
          </div>
          <div className={'datetime'}>
            {
              formatDate(new Date(item.timestamp * 1000))
            }
          </div>
        </div>
        <div className={'flex meta-layout'}>
          <div>
            <ReadonlyFormItem text={item.txId} theme={'transparent'}/></div>
          </div>
        </div>
       
    </div>;
  });
  
 
  export function OtherContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [txList, setTxsList] = useState([]);
  const {accountId, contractName} = contractInfo
  console.log("contractInfo",contractInfo)
  useEffect(()=>{
    contractStoreUtils.getContractTxs({
        contractName,
        accountId,
    }).then((res) =>{
        setTxsList(txList)
    })
  },[])
 
  return <DetailPage title={'ohter-20'} backUrl={'/'}>
 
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
            itemSize={132}
            width={'100%'}
            className={'txlogs-vtable'}>
            {Row(txList, contractInfo)}
          </FixedSizeList>
      }
       
    </div>
  </DetailPage>;
}




