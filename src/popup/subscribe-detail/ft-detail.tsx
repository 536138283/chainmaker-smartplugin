/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../../utils/interface';
import { DetailPage, ReadonlyFormItem } from '../../utils/common';
import { Form, Status, Text } from 'tea-component';

import { FixedSizeList } from 'react-window';
import { formatDate } from '../../utils/utils';
import { contractStoreUtils, SubscribeContractItem } from '../../utils/storage';



const Row = (logs, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const item = logs[index];
    return <div key={index} style={style}>
      <div className={'txlogs-item'}>
        <div className={'flex meta-layout'}>
          <div className={'status'}>
            <Text theme={item.txType === "+" ? 'success' : 'danger'}>
              {item.txType === "+" ? '转入' : '转出'}
            </Text>
          </div>
          <div className={'datetime'}>
            {
             `${item.txType} ${item.amount} ${contract.FTPerName}`
            }
          </div>
        </div>
        <div className={'flex meta-layout'}>
          <div>
            <ReadonlyFormItem text={item.txId} theme={'transparent'}/></div>
          </div>
          <div>
            {
              formatDate(new Date(item.timestamp * 1000))
            }
          </div>
        </div>
       
    </div>;
  });
  
 
function ftDetailPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [txList, setTxsList] = useState([]);
  const {accountId, contractName} = contractInfo

  useEffect(()=>{
    contractStoreUtils.getContractTxs({
        contractName,
        accountId,
    }).then((res) =>{
        setTxsList(txList)
    })
  },[])
 
  return <DetailPage title={'FT-20'} backUrl={'/'}>
    <div className="contract-header">
        <div className="contract-logo"></div>
        <div>123456.12345678 ETH</div>
    </div>
    <div className="tx-title">交易记录</div>
    <div className="tx-list">
    {
        txList.length === 0 ? <Status
            icon={'blank'}
            size={'l'}
            title={'暂无转账记录'}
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

export default ftDetailPage;


