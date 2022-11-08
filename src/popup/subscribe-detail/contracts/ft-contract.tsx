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
import { formatDate, invokeContract } from '../../../utils/utils';
import { contractStoreUtils, SubscribeContractItem } from '../../../utils/storage';
import { useWatch } from 'react-hook-form';
import { useAccounts } from '../../../utils/hooks';
import { useChainStore } from '../../popup';
import { ContractLogo } from '../../../components/contract-logo';



const Row = (list, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const item = list[index];
    const navigate = useNavigate();
    return <div key={index} style={style}>
      <div className={'txlogs-item'} onClick={()=>navigate("/transaction-detail", {
        state: item
      })}>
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
  
 
  export function FtContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [txList, setTxsList] = useState([]);
  const {accountId, contractName, FTPerName, FTMinPrecision, contractIcon } = contractInfo

  const selectedAccountId: string = "ec47ae0f0d6a0e952c240383d70ab43b19997a9f"
  const selectedChain = useChainStore(state => state.selectedChain);
  const accounts = useAccounts(selectedChain?.chainId);

 

  useEffect(()=>{
      // 查询合约余额
    const queryContract = {
      "contractName":contractName,
      "params":{
        "account": "ec47ae0f0d6a0e952c240383d70ab43b19997a9f", //selectedAccountId
        "time": Math.round(Date.now()/ 1000)
      },
      "method":"balanceOf"
    }
    const ticket= String(Date.now())
    // invokeContract(
    //   selectedChain.chainId,
    //   accounts[+selectedAccountId], 
    //   queryContract, 
    //   ticket
    //   ).then((res)=>{
    //     console.log("queryContract res",res)
    //   })
    
    // 查询转账交易
    contractStoreUtils.getContractTxs({
        contractName,
        accountId,
    }).then((res) =>{
        setTxsList(txList)
    })
  },[])
 
  return <DetailPage title={contractName} backUrl={'/'}>
    <div className="contract-header">
        <div className="contract-header-logo">
          <ContractLogo logoToken={contractIcon} size={40} />
        </div>
        <div  className="contract-header-title">123456.1234 {FTPerName}</div>
    </div>
    <div className="tx-title tea-mt-4n">交易记录</div>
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




