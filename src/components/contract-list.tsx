

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useAccounts } from '../utils/hooks';

import { useLocation, useNavigate } from 'react-router-dom';
import { CreateUserContractRequest, InvokeUserContractRequest } from '../event-page';

import { useChainStore } from '../popup/popup';

import { ContractLogo } from '../components/contract-logo';
import { contractStoreUtils, SubscribeContractItem } from '../utils/storage';
import { List } from 'tea-component';

const contractList1:SubscribeContractItem[] = [
    {contractName:"contractTest", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
    {contractName:"contractTestOther", contractType:"OTHER"},
    {contractName:"contractTestFT", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
    {contractName:"contractTestNFT", contractType:"NFT"}
   ] 

export function ContractList() {
  const location = useLocation();
  const navigate = useNavigate();

  const [contractList, setContractList] = useState(contractList1)
  const selectedChain = useChainStore(state => state.selectedChain);
  const accounts = useAccounts(selectedChain?.chainId);
  const accountId = accounts[0]?.address   
  console.log(selectedChain,accounts)
  useEffect(()=>{
     if(!accountId) return
     contractStoreUtils.getSubscribe(accountId).then(contractList=>{
        console.log(contractList)
        setContractList(contractList)
    })
  },[accountId])


  return <List>
      {
        contractList.map((contract,index)=>{
          return  <List.Item key={index} className={'flex-space-between'} onClick={() => {
            navigate(`/subscribe-contract/contract-detail`, {
              state: contract,
            });
          }} >
          <div className="flex">
            <ContractLogo logoToken={contract.contractIcon} size={20} /><div> {contract.contractName}</div> 
          </div>
          <span>{">"}</span>
        </List.Item>
        })
      }
    </List>
}



