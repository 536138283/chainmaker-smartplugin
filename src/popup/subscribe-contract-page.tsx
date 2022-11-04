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
import chainStorageUtils from '../utils/storage';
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

  const signatureConfirmRef = useRef();

  const onSubmit = useCallback(async () => {
    // setLoading(true);
    const values = getValues() 
    let { chain, chainClient } = await initChainSdkFromStorage(selectedChain.chainId, accounts[+selectedAccountId]);
    //find_by_file_hash
    const result = await chainClient.callUserContract.queryContract({
      contractName:values.contractName || "test.txt", method: "find_by_file_hash", params:{"file_hash":"1234567890"}
    })
    // 订阅合约，交易成百上千怎么办
    // 方案1 订阅合约后， 查询该链最新区块，根据最新区块反查交易数据至初始区块，筛选当前合约，当前用户交易记录。
    //    1. 当前显示数据小于10时， 并发5，无间隔
    //    2. 数据大于10时， 并发2， 间隔10s
    // 方案2 ：
    // a 订阅
    //      1. FT: 订阅合约后， 查询该链最新区块，记录为订阅起始区块，
            // FT: 进入列表：①调用合约方法获取余额，②主动触发一次合约bg交易查询查询
    //      2. NFT: 订阅合约后， 查询该合约下所以NFT(方法待定)
    //      // 进入列表：查询该合约下所以NFT(方法待定)
    //      3. other: 订阅合约后，  查询该链最新区块，记录为订阅起始区块，
    //      // FT: 进入列表：①调用合约方法获取余额，②主动触发一次合约bg交易查询查询

    // b bg: 轮询(30s)所有"ft\other"订阅合约，查询最新区块
    //     轮询最新区块>起始区块，合约同步pedding,生产补偿队列、待补偿队列（maxlength:100， 支持暂停、重启、终止）
    //    ①根据区块获取交易（并发5，无间隔 ）=> ②筛选当前合约用户=> 
    //    ③解析参数得到交易方法、类型=> ft，出入; other：method，id
    ///   ④入出则推进size100队列=>  ft，出入，other：all
    //    数据结构： { height, time, txType, detail, e，txID, method}
    //    

    console.log("queryContract result", result)
    // 创建合约
    // {"contractName":"textContract","contractVersion":"v1.0.0","contractFile":"c8016ff9-e3be-4e8b-9b69-a5580ce110b4","runtimeType":"WASMER","params":{}}
    // 执行合约
    // {"contractName":"textContract","params":{"file_hash":"1234567890","file_name":"test.txt","time":1666943188},"method":"save"}

    // 获取合约数据, method是怎么确认：find_by_file_hash？
    /// 3种合约数据获取的接口和参数， 交易记录列表和交易详情的数据 
      // FT类则需要在列表展示该账户目前在该合约里持有的token数量、余额？ 交易列表（保留的小数点位数为订阅合约时配置的精度）， 
      // nft列表？
      // other 合约方法名？
      // 创建这个3个类型的合约并验证。？？？
       // 只有监听合约事件才能获取交易列表、？？、

    // 接口是否可校验合约类型错误


    // 存储值订阅列表
    // const [userSignKeyFile,
    //   userSignCrtFile,
    //   userPublicKeyFile,
    // ] = await chainStorageUtils.uploadFiles([
    //   values.userSignKeyFile,
    //   values.userSignCrtFile,
    //   values.userPublicKeyFile,
    // ]);

    // const doConfirm = async () => {
    //   try {
    //     //setLoading(true);
    //     if (!await preCheckForSignature(selectedChain)) {
    //       return;
    //     }
    //     if (contractRequest.operation === 'createUserContract') {
    //       await createContract(selectedChain.chainId,
    //         accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
    //     } else {
    //       await invokeContract(selectedChain.chainId,
    //         accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
    //     }
    //     navigate('/tx-logs');
    //     chainStorageUtils.setLastTransTime();
    //   } catch (e) {
    //   } finally {
    //     setLoading(false);
    //   }
    // };
    // if ((await chainStorageUtils.getLastTransTime())) {
    //   doConfirm();
    // } else {
    //   // @ts-ignore
    //   signatureConfirmRef.current.show({
    //     confirm: doConfirm,
    //   });
    // }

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


