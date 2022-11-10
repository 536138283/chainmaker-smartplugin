/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Form, Input, message, Select } from 'tea-component';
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
import { createIconToken } from '../components/contract-logo';

const ContractTypeFT = "FT";
const ContractTypeOptions =[
  { text:"FT类",value: ContractTypeFT},
  { text:"NFT类",value:"NFT"},
  { text:"其他类",value:"OTHER"}]

function SubScribeContractPage() {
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

  const selectedChain = useChainStore(state => state.selectedChain);
  // TODO: 待获取当前account
  const accounts = useAccounts(selectedChain?.chainId)
  
  const accountId = accounts[0]?.address;
  const [loading, setLoading] = useState(false);
  const [contractType, setContractType] = useState(ContractTypeFT)
  const [FTPerName, setFTPerName] = useState("")

  const onSubmit = useCallback(async () => {
    // setLoading(true);
    const values:SubscribeContractItem = getValues() 
    contractStoreUtils.setSubscribe(
      accountId, {contractType, FTPerName, contractIcon: createIconToken(), ...values}
    ).then(() =>{
      message.success({content:"订阅成功"})
    }).catch((err) => {
      message.error({content:"订阅失败:"+err})
    })
  }, [accountId, FTPerName, contractType]);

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
              onClick={onSubmit} loading={loading}>确定订阅</Button>
    </footer>
  </DetailPage>;
}

export default SubScribeContractPage;


