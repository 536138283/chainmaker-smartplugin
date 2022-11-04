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
import { CreateUserContractRequest, InvokeUserContractRequest } from '../event-page';
import { createContract, invokeContract, preCheckForSignature } from '../utils/utils';
import { useChainStore } from './popup';
import GlossaryGuide from '../utils/glossary-guide';
import chainStorageUtils, { contractStoreUtils, ContractTxItem, renderTokenIcon } from '../utils/storage';


function TokenIcon({token}){
  const icon = useRef(null);
  // renderTokenIcon(token)
  useEffect(() => {
    renderTokenIcon(icon.current,token, 20);
  },[token])
  return <div ref={icon} style={{width:"20px", height:"20px", position:"relative", borderRadius:"50%", overflow: "hidden"}}></div>
}

function SignaturePage() {
  const location = useLocation();
  const [contractRequest, setContractRequest] = useState<(CreateUserContractRequest | InvokeUserContractRequest)>();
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
  const selectedChain = useChainStore(state => state.selectedChain);
  const accounts = useAccounts(selectedChain?.chainId);
  const [loading, setLoading] = useState(false);
  const accountOptions = useMemo(() => {
    return accounts.map((item, index) => ({
      value: String(index),
      text: item.name,
    }));
  }, [accounts]);

  const signatureConfirmRef = useRef();
  useMemo(async ()=>{
    const contractList = [
      {contractName:"c1", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
      {contractName:"c2", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
      {contractName:"c3", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
      {contractName:"c4", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"}
      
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
          console.log("contractRequest.body",contractRequest.body, selectedAccountId)
       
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

  useEffect(() => {
    setValue('accountId', accounts.length ? String(0) : null, { shouldValidate: true });
  }, [accounts]);

  useEffect(() => {
    if (location.state) {
      setContractRequest(location.state as any);
    }
  }, [location.state]);

  return <div className={'login signature'}>
    <img className={'login-img'} src={'./img/logo.png'} alt={''}/>
    <div>
      {
        contractList.map((contract,index)=>{
          return  <div key={index} className={'cursor'} onClick={() => {
            navigate(`/contract/${contract.contractName}`, {
              state: contract,
            });
          }}>
          <div className="flex-grow">
            <div> {contract.contractName}</div>
            <TokenIcon token={contract.tokenIcon} />
          </div>
        </div>
        })
      }
    </div>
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
   
  </div>;
}

export default SignaturePage;


