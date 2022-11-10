

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAccounts } from '../utils/hooks';

import { useLocation, useNavigate } from 'react-router-dom';
import { CreateUserContractRequest, InvokeUserContractRequest } from '../event-page';

import { useChainStore } from '../popup/popup';

import { ContractLogo } from '../components/contract-logo';
import { contractStoreUtils, SubscribeContractItem } from '../utils/storage';
import { List } from 'tea-component';
import '../iconsvg/index';
import { balanceOf } from '../utils/utils';


export function ContractList() {
  const location = useLocation();
  const navigate = useNavigate();

  const [contractList, setContractList] = useState([])
  const selectedChain = useChainStore(state => state.selectedChain);
  const account = useAccounts(selectedChain?.chainId)[0];
  const accountId = account?.address   
  console.log(selectedChain,account)
  useEffect(()=>{
     if(!accountId) return
     contractStoreUtils.getSubscribe({accountId}).then(contractList=>{
        console.log(contractList)
        setContractList(contractList)
        contractList.forEach((ele,index)=>{
          const {contractType, contractName } = ele
          if(contractType==="FT"){
            console.log("查余额", ele, accountId)
            // 查询余额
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
                const nextList = Object.assign([],contractList)
                nextList.splice(index, 1, {...ele, sum:res})
                console.log("nextList",nextList)
                setContractList(nextList)
              }).catch((err)=>{
                console.log(err)
              })
          }
        })
    })
  },[accountId])


  return <List>
      {
        contractList.map((contract,index)=>{
          return  <List.Item key={index} className={'flex-space-between contract-list-item'} onClick={() => {
            navigate(`/subscribe-contract/contract-detail`, {
              state: contract,
            });
          }} >
          <div className="flex">
            <ContractLogo logoToken={contract.contractIcon} size={20} />
            <div className="tea-ml-2n txs-h3"> {contract.contractName}</div> 
          </div>
          <div>
            {contract.sum && <span className="text-normal">{Number(contract.sum).toFixed(contract.FTMinPrecision)}</span>}
            <svg className="tea-ml-2n" width="6px" height="12px" version="1.1"
            xmlns="http://www.w3.org/2000/svg">
                <polyline points="0,0 6,6 0,12"
                style={{fill:"white",stroke:"#666",strokeWidth:"1"}}/>
            </svg>
          </div>
        </List.Item>
        })
      }
    </List>
}



