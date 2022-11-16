/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Form, Input, Select } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useAccounts } from '../utils/hooks';
import { ProductGuideLink, SignatureConfirmModal } from '../utils/common';
import { useLocation, useNavigate } from 'react-router-dom';
import { SendRequestParam } from '../event-page';
import { createContract, invokeContract, preCheckForSignature } from '../utils/utils';
import { useChainStore } from './popup';
import GlossaryGuide from '../utils/glossary-guide';
import chainStorageUtils from '../utils/storage';
import { ContractLogo } from '../components/contract-logo';



function SignaturePage() {
  const location = useLocation();
  const [contractRequest, setContractRequest] = useState<SendRequestParam>();
  const navigate = useNavigate();
  const {
    control,
    setValue,
    formState: { isValid },
  } = useForm({
    mode: 'onBlur',
  });
  const [contractList, setContractList] = useState([])
  const selectedAccountId: string = useWatch({ name: 'accountId', control });
  const selectedChainId: string = useWatch({ name: 'chainId', control });
  const {selectedChain, setSelectedChain} = useChainStore();
  // const [accounts, setAccounts] = useState([]);
  // const accounts = useAccounts(selectedChain?.chainId);
  const [loading, setLoading] = useState(false);
  // const accountOptions = useMemo(() => {
  //   return accounts.map((item, index) => ({
  //     value: String(index),
  //     text: item.name,
  //   }));
  // }, [selectedAccountId]);

  const signatureConfirmRef = useRef();
  useMemo(async ()=>{
    const contractList = [
      {contractName:"contractTest", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
      // {contractName:"contractTestOther", contractType:"OTHER"},
      // {contractName:"contractTestFT", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
      // {contractName:"contractTestNFT", contractType:"NFT"}
      
    ] //await contractStoreUtils.getSubscribe(selectedAccountId)
    setContractList(contractList)
  },[selectedAccountId])
  const onSubmit = useCallback(async () => {
    const doConfirm = async () => {
      try {
        setLoading(true);
        if (!await preCheckForSignature(selectedChain)) {
          return;
        }
        if (contractRequest.operation === 'createUserContract') {
          await createContract(selectedChain.chainId,
            accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
        } else {
          await invokeContract(selectedChain.chainId,
            accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
          // 检查加入订阅
          console.log("contractRequest.body",contractRequest.body, contractRequest.ticket)
       
        }
        navigate('/tx-logs');
        chainStorageUtils.setLastTransTime();
      } catch (e) {
      } finally {
        setLoading(false);
      }
    };
    if ((await chainStorageUtils.getLastTransTime())) {
      doConfirm();
    } else {
      // @ts-ignore
      signatureConfirmRef.current.show({
        confirm: doConfirm,
      });
    }

  }, [contractRequest, selectedChain, accounts, selectedAccountId]);

  const updateAccountByAddress = useCallback((address)=>{
    console.log(address,accounts);
    const account = accounts.find(ac=>ac.address ===  address);
    if(account){
      const index = accounts.indexOf(account);
      console.log(address,accounts,index);
      setValue('accountId', String(index), { shouldValidate: true });
    }
  },[accounts]);
  const updateAccountSelectByState = useCallback(() => { 
    const state = location.state as SendRequestParam;
    if (state) {
      console.log(state);
      if(state?.chainId){
        chainStorageUtils.getChain(state?.chainId).then(chain=>{
          if(chain){
            setSelectedChain(chain);
            chainStorageUtils.setSelectedChain(chain).then(()=>{
              if(state?.accountAddress){
                updateAccountByAddress(state?.accountAddress);
              }
            });
          }
        });
      }else{
        if(state?.accountAddress){
          updateAccountByAddress(state?.accountAddress);
        }
      }
    }
  }, [updateAccountByAddress]);

  // useEffect(() => {
  //   setValue('accountId', accounts.length ? String(0) : null, { shouldValidate: true });
  // }, [accounts]);

  useEffect(()=>{
    const state = location.state as SendRequestParam;
    setContractRequest(state);
    if(state?.chainId){
      chainStorageUtils.getChain(state?.chainId).then(chain=>{
        if(chain){
          setSelectedChain(chain);
          chainStorageUtils.setSelectedChain(chain).then(()=>{
            if(state?.accountAddress){
              updateAccountByAddress(state?.accountAddress);
            }
          });
        }
      });
    }else{
      if(state?.accountAddress){
        updateAccountByAddress(state?.accountAddress);
      }
    }
  },[])


  return <div className={'login signature'}>
    <img className={'login-img'} src={'./img/logo.png'} alt={''}/>
    <Form layout={'vertical'} className={'mt-4n'}>
      <Form.Item
        label={<GlossaryGuide title={'待上链信息'}/>}>
        <Input
          size={'full'}
          readOnly
          multiline
          value={JSON.stringify(contractRequest?.body)}
        />
      </Form.Item>
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="chainId"
        render={({ field }) => (
          <Form.Item
            label={<GlossaryGuide title={'选择区块链网络'}/>}>
            <Select
              size={'full'}
              appearance="button"
              options={chainOptions}
              placeholder="区块链网络名称"
              {...field}
            />
          </Form.Item>
        )}
      />
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="accountId"
        render={({ field }) => (
          <Form.Item
            label={<GlossaryGuide title={'选择账户'}/>}>
            <Select
              size={'full'}
              appearance="button"
              options={accountOptions}
              placeholder="请选择账户"
              {...field}
            />
          </Form.Item>
        )}
      />
    </Form>
    <div className={'flex-grow'}/>
    <footer>
      <Button type={'primary'} className={'btn-lg'} disabled={!isValid || !Boolean(contractRequest)}
              onClick={onSubmit} loading={loading}>发起上链交易</Button>
      <ProductGuideLink/>
    </footer>
    <SignatureConfirmModal ref={signatureConfirmRef}/>
    {/* <div onClick={updateAccountSelectByState}>test</div> */}
   
  </div>;
}

export default SignaturePage;


