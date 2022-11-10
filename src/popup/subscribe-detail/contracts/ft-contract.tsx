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
import { balanceOf, formatDate, invokeContract } from '../../../utils/utils';
import { contractStoreUtils, SubscribeContractItem } from '../../../utils/storage';
import { useWatch } from 'react-hook-form';
import { useAccounts } from '../../../utils/hooks';
import { useChainStore } from '../../popup';
import { ContractLogo } from '../../../components/contract-logo';
import { TxsItem } from '../../../components/txs-item';



const Row = (list, contract) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const item = list[index];
    const navigate = useNavigate();
    return <div key={index} style={style}>
      <TxsItem {...item} {...contract} copyable={false}  onClick={()=>navigate("/subscribe-contract/transaction-detail", {
        state: {
          txInfo:item,
          contractInfo: contract
        }
      })} />
     
    </div>;
  });
  
 
  export function FtContractPage() {
  const location = useLocation();
  const contractInfo = location.state as SubscribeContractItem 
  const [txList, setTxsList] = useState([]);
  const [sum, setSum] = useState(null);
  const {contractName, FTPerName, FTMinPrecision, contractIcon } = contractInfo
  const selectedChain = useChainStore(state => state.selectedChain);
  // TODO: 待获取当前account
  const account = useAccounts(selectedChain?.chainId)[0];
  const accountId = account?.address;

 

  useEffect(()=>{
      // 查询合约余额
    if(!accountId) return;
    const queryContract = {
      "contractName":contractName,
      "params":{
        "account": accountId, //selectedAccountId
        "time": Math.round(Date.now()/ 1000)
      },
      "method":"balanceOf"
    }
    const ticket= String(Date.now())
    balanceOf(
      selectedChain.chainId,
      account, 
      queryContract, 
      ticket
      ).then((res)=>{
        setSum(Number(res).toFixed(FTMinPrecision))
      })
    // 查询转账交易
    contractStoreUtils.getContractTxs({
        contractName,
        accountId,
    }).then((res) =>{
      console.log(res)
        setTxsList(res)
    })
  },[accountId, contractName])
 
  return <DetailPage title={contractName} className="free-width" backUrl={'/'}>
    <div className="contract-header">
        <div className="contract-header-logo">
          <ContractLogo logoToken={contractIcon} size={40} />
        </div>
        <div  className="contract-header-title">{sum} {FTPerName}</div>
    </div>
    <div className="txs-h2 tea-mt-4n">交易记录</div>
    <div className="txs-list">
    {
        txList.length === 0 ? <Status
            icon={'blank'}
            size={'l'}
            title={'暂无转账记录'}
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




