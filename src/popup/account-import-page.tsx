/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useState, useRef, useMemo } from 'react';
import { Button, Form, Input, message, Radio, RadioGroup, Select, Switch, Modal } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils, { Validator } from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useLocation, useNavigate } from 'react-router-dom';
import chainStorageUtils, { settingStoreUtils } from '../utils/storage';
import { Account, AccountForm, Chain, ChainForm, PluginSetting } from '../utils/interface';
import { DetailPage, ConfirmModal } from '../utils/common';
import {getAddressFromKeyPemFile} from '../../web-sdk/glue';
import {
  accountModeOptions,
  getChainConfig,
  DEFAULT_HOSTNAME,
  pick,
  readNameFromCert,
  uploadCerts, trimFileNameSuffix, getChainVersion, protocolOptions, isLackTLSChain, updateChainTLS,
} from '../utils/utils';
import { useChainStore } from './popup';
import GlossaryGuide from '../utils/glossary-guide';
import { TextInfo } from '../components/text-info';
import { useAccounts } from '../utils/hooks';
import { SendRequestImportAccountConfig } from '../event-page';
import { accountFieldsLableMap } from '../config/chain';
import { Base64 } from 'js-base64';

export async function createCrtName(values: AccountForm, mode: Chain['accountMode']) {
  if (mode === 'permissionedWithCert') {
    return await readNameFromCert(values.userSignCrtFile);
  }
 return null;
}


const createPemFile = function(base64Str, filename, type="") {
  if(!base64Str) return null
  const parts = new Blob([base64Str], {type: "application/x-pem-file"});
  const file  = new  File([parts], filename, { type }) as File & string;
  return file
  //公钥证书： "application/x-x509-ca-cert"
  //私钥：""
}

function AccountImportPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const pageState = location.state as SendRequestImportAccountConfig
  const {chainId, body: accountParems} = pageState
  const accounts = useAccounts(chainId);
  const {chains, setChains, setSelectedChain, currentAccount, setCurrentAccount} = useChainStore();
  const chain = chains.filter((ele)=>ele.chainId===chainId)[0]
  const [pluginSetting, setPluginSetting] = useState<PluginSetting>();
  const lackTLS = useMemo(()=>isLackTLSChain(chain),[chain])
  const handleCancel = useCallback(() => {
    navigate('/accounts');
  }, []);

  // 修改选中链
  useEffect(()=>{
    if(!chain){
      message.error({
        content: '无效的chainId，请先添加链配置',
      });
      navigate('/chains');
      return
    }
  
    setSelectedChain(chain);
  },[chain])

  
  const httpFailRef = useRef<typeof ConfirmModal>();
  const chainFailRef = useRef<typeof ConfirmModal>();
 
  const [loading, setLoading] = useState(false);

  const handleClick = useCallback(async () => {

    // 验证导入内容
    const orgIdValidate = Validator.validateOrgId(accountParems.orgId)
    if(orgIdValidate) {
      return message.error({content: orgIdValidate})
    }
    setLoading(true);
    const values = getValues() as (ChainForm & AccountForm);
  
    try {
        // 生成文件
      values.userSignKeyFile =  createPemFile(accountParems.userSignKeyBase64, 'client1.sign.key')
      values.userSignCrtFile =  createPemFile(accountParems.userSignCrtBase64, 'client1.sign.crt', "application/x-x509-ca-cert")
      values.userPublicKeyFile =  createPemFile(accountParems.userPublicKeyBase64, 'client1.public.key', "application/x-x509-ca-cert")
      values.orgId = accountParems.orgId

      const [userSignKeyFile,
        userSignCrtFile,
        userPublicKeyFile,
      ] = await chainStorageUtils.uploadFiles([
        values.userSignKeyFile,
        values.userSignCrtFile,
        values.userPublicKeyFile,
      ]);
      console.log("=== AccountImportPage === ", accountParems, values);
      // 未链接的http链验证
      if(chain.protocol==="HTTP" && !chain.version){
        try {
          console.debug("检测是否支持http",chain.nodeIp)
          await getChainVersion(`http${chain.tlsEnable?'s':''}://${chain.nodeIp}`)
        } catch (e) {
          console.debug("getChainVersion error", e)
          if(e.code === 0 && chain.tlsEnable){
            // @ts-ignore
            httpFailRef.current.show();
          }else{
            // @ts-ignore
            chainFailRef.current.show();
          }
          setLoading(false);
          return
        }
      }
      // 构造account
      const address = await getAddressFromKeyPemFile(values.userSignKeyFile);
      const account: Account = chain.accountMode === 'public' ? {
        userSignKeyFile,
        userPublicKeyFile,
        name: accountParems.name || trimFileNameSuffix(values.userSignKeyFile.name),
        crtName: await createCrtName(values, chain.accountMode),
        address,
        ...accountParems
      } : {
        userSignKeyFile,
        userSignCrtFile,
        crtName: await createCrtName(values, values.accountMode),
        // 默认为证书文件名
        name: accountParems.name || trimFileNameSuffix(values.userSignCrtFile.name),
        orgId: accountParems.orgId,
        address,
      };

      if (lackTLS) {
        const res = await updateChainTLS(chain, values);
        if (res) {
          setSelectedChain(res.updatedChain);
          setChains(res.chains);
        } else {
          message.error({
            content: '区块链网络连接失败',
          });
        }
        if(!values.userTLSKeyFile || !values.userTLSKeyFile){
          // 上传
        }
        const { crtFileName, keyFileName } = await uploadCerts(values.userTLSKeyFile, values.userTLSCrtFile);
        chain.userTLSCrtFile = crtFileName;
        chain.userTLSKeyFile = keyFileName;
        chain.proxyURL = pluginSetting.proxyHostnameTls;
      }
  
      await chainStorageUtils.addChainAccount(chain.chainId, account)
      setLoading(false);
      if(!currentAccount){
        chainStorageUtils.setCurrentAccount(account.address).then((res)=>{
          setCurrentAccount(res);
        })
      }
      // 原子性？
     
      navigate('/accounts');
    } catch (e) {
      console.error(e);
      setLoading(false);
      message.error({
        content: '添加区块链账户失败\n' + e,
        duration: 5000,
      });
    }
  }, [ pluginSetting]);


  useEffect(() => {
    chainStorageUtils.getSetting().then(res => {
      setPluginSetting(res);
    });
  }, []);
 
  const accountConfigList = []
  Object.keys(accountParems).forEach(key => {
    const label = accountFieldsLableMap[key]
    if(label && accountParems[key]!=="") accountConfigList.push({label, value:String(accountParems[key])}) 
  })
  return <><DetailPage title={'导入链账户'} backUrl={'/'}>
    <TextInfo
      sourceData={accountConfigList}
      lableBold={true}
      className="border-box"
    />
    {
      lackTLS? <Form layout={'vertical'}>
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="userTLSCrtFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="用户TLS证书">
            <UploadFile
              {...field}
              accept=".crt"
              onSuccess={(key: File | null) => {
                setValue(field.name, key, {
                  shouldValidate: true,
                });
              }}
            />
          </Form.Item>
        )}
      />
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="userTLSKeyFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="用户TLS私钥">
            <UploadFile
              {...field}
              accept=".key"
              onSuccess={(key: File | null) => {
                setValue(field.name, key, {
                  shouldValidate: true,
                });
              }}
            />
          </Form.Item>
        )}
      />
    </Form>
     :null
    }
    
    {
      <footer className={'mt-12n btn-group'}>
        <Button type={'weak'} onClick={handleCancel}>
          取消
        </Button>
        <Button type={'primary'} disabled={!isValid} onClick={handleClick} loading={loading}>
          确认添加
        </Button>
      </footer>
    }
    <ConfirmModal title={'系统提示'} ref={httpFailRef} isHideConfirmBtn={true} cancelBtnText={"关闭"}>
      {'https请求失败，请检测tls证书是否被信任'}
    </ConfirmModal>
    <ConfirmModal title={'系统提示'} ref={chainFailRef} isHideConfirmBtn={true} cancelBtnText={"关闭"}>
      {'添加链配置失败，请检测长安链节点配置是否支持HTTP协议、TLS验证模式是否配置正确'}
    </ConfirmModal>
  </DetailPage></>;
}

export default AccountImportPage;
