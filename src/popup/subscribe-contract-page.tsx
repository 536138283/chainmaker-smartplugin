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
import { createContract, initChainSdkFromStorage, invokeContract, preCheckForSignature } from '../utils/utils';
import { useChainStore } from './popup';
import GlossaryGuide from '../utils/glossary-guide';
import { contractStoreUtils, SubscribeContractItem } from '../utils/storage';
import { DetailPage } from '../utils/common';

const ContractTypeFT = "FT";
const ContractTypeOptions =[{ text:"FT类",value: ContractTypeFT},{ text:"NFT类",value:"NFG"},{ text:"其他类",value:"OTHER"}]

function SignaturePage() {
  const location = useLocation();
  const [contractRequest, setContractRequest] = useState<(CreateUserContractRequest | InvokeUserContractRequest)>();
  const navigate = useNavigate();
  const {
    control,
    setValue,
    getValues,
    formState: { isValid },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
    
      "FTMinPrecision": 4,
    } as any
  });
  const handleCancel = useCallback(() => {
    navigate('/chains');
  }, []);
  const selectedAccountId: string = useWatch({ name: 'accountId', control });
  const selectedChain = useChainStore(state => state.selectedChain);
  const accounts = useAccounts(selectedChain?.chainId);
  const [loading, setLoading] = useState(false);
  const [contractType, setContractType] = useState(ContractTypeFT)
  const [FTPerName, setFTPerName] = useState("")
  const accountOptions = useMemo(() => {
    return accounts.map((item, index) => ({
      value: String(index),
      text: item.name,
    }));
  }, [accounts]);
  const onSubmit = useCallback(async () => {
    // setLoading(true);
    const values:SubscribeContractItem = getValues() 
    contractStoreUtils.setSubscribe(
      selectedAccountId, values
    )
  }, [contractRequest, selectedChain, accounts, selectedAccountId]);

  useEffect(() => {
    setValue('accountId', accounts.length ? String(0) : null, { shouldValidate: true });
  }, [accounts]);

  useEffect(() => {
    if (location.state) {
      setContractRequest(location.state as any);
    }
  }, [location.state]);

  const currentValues = getValues()
  console.log("change",currentValues)
  return <DetailPage title={'订阅合约'} backUrl={'/'}>
    <Form layout={'vertical'} className={'mt-4n'}>
    
      <Form.Item
        label={<GlossaryGuide title={'合约类型'}/>}>
        <Select
          size={'full'}
          value={contractType}
          onChange={setContractType}
          appearance="button"
          options={ContractTypeOptions}
          
        />
      </Form.Item>
       
      <Controller
        control={control}
        name="contractName"
        rules={{
          required: '请输入合约名称',
        }}
        render={({ field }) => (
          <Form.Item
            extra="请确保该合约已经部署到当前链上，否则将获取不到数据"
            label={<GlossaryGuide title={'合约名称'}/>}>
            <Input
            size={'full'}
          
            {...field}
          />
          </Form.Item>
        )}
      />
      {
        contractType===ContractTypeFT && <>
        <Form.Item
          label={<GlossaryGuide title={'FT简称'}/>}>
          <Input
          size={'full'}
          value={FTPerName}
          onChange={setFTPerName}
        />
        </Form.Item>
        <Controller
          control={control}
          name="FTMinPrecision"
          render={({ field }) => (
            <Form.Item
              label={<GlossaryGuide title={'最小精度'}/>}>
              <Input
              type="number"
              min={1}
              max={8}
              size={'full'}
              {...field}
            />
            </Form.Item>
          )}
        />
      </>}
    </Form>

  
    <footer className={'mt-6n'}>
      <Button type={'primary'} className={'btn-lg'} disabled={!isValid || contractType===ContractTypeFT && !FTPerName}
              onClick={onSubmit} loading={loading}>发起上链交易</Button>
    </footer>
  </DetailPage>;
}

export default SignaturePage;


