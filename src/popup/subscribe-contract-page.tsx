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
import { symbol } from '../utils/utils';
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
    mode: 'onChange',
    defaultValues: {
      "FTMinPrecision": 4,
    } as any
  });

  const { selectedChain, currentAccount} = useChainStore();
  const [loading, setLoading] = useState(false);
  const [contractType, setContractType] = useState(ContractTypeFT)
  const [FTPerName, setFTPerName] = useState("")
  const [contractName, setContractName] = useState("")
  const navigate = useNavigate();
  const onSubmit = useCallback(async () => {
    // setLoading(true);
    const values:SubscribeContractItem = getValues() 
    contractStoreUtils.setSubscribe(
      selectedChain.chainId, {contractType, FTPerName, contractIcon: createIconToken(),contractName, ...values}
    ).then(() =>{
      message.success({content:"订阅成功"})
      setTimeout(()=>{
        navigate("/")
      },1000)
    }).catch((err) => {
      message.error({content:"订阅失败:"+err})
    })
  }, [selectedChain.chainId, FTPerName, contractType,contractName]);

  const getSymbol = () => {
    if (contractName && contractType===ContractTypeFT) {
      symbol(
        {contractName, account:currentAccount, chainId: selectedChain.chainId}
      ).then((res:string|undefined) => {
        if (res) {
          setFTPerName(res)
        } else {
          message.error({content:"查询不到该合约，请检查您输入的信息是否正确。"})
        }
        console.log("symbol返回值",res)
      })
    }
  };

  const currentValues = getValues()
  return <DetailPage title={'订阅合约'} backUrl={'/'}>
    <Form layout={'vertical'} className={'mt-4n'}>
    
      <Form.Item
        label={<GlossaryGuide title={'合约类型'}/>}>
        <Select
          size={'full'}
          matchButtonWidth
          value={contractType}
          onChange={setContractType}
          appearance="button"
          options={ContractTypeOptions}
          
        />
      </Form.Item>
      <Form.Item
        extra="请确保该合约已经部署到当前链上，否则将获取不到数据"
        label={<GlossaryGuide title={'合约名称'}/>}>
        <Input
        size={'full'}
        onBlur={getSymbol}
        onChange={setContractName}
      />
      </Form.Item>
     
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
              step={1}
              min={1}
              max={8}
              size={'full'}
              {...field}
              onChange={(nextVal) => {
                field.onChange(Math.max(Math.min(parseInt(nextVal.charAt(nextVal.length-1))||1,8),1))
              }}
            />
            </Form.Item>
          )}
        />
      </>}
    </Form>

  
    <footer className={'mt-6n'}>
      <Button type={'primary'} className={'btn-lg'} disabled={!isValid || contractType===ContractTypeFT && (!FTPerName || !contractName)}
              onClick={onSubmit} loading={loading}>确定订阅</Button>
    </footer>
  </DetailPage>;
}

export default SubScribeContractPage;


