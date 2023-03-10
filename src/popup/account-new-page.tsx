/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmModal, DetailPage } from '../utils/common';
import { Button, Form, Input, message } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils, { Validator } from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { Account, AccountForm, Chain, PluginSetting } from '../utils/interface';
import chainStorageUtils, { settingStoreUtils } from '../utils/storage';
import { useLocation, useNavigate } from 'react-router-dom';
import { getChainConfig, getChainVersion, initChainSdk, isLackTLSChain, isOfficialChain, retryOfficialChain, trimFileNameSuffix, updateChainTLS, uploadCerts } from '../utils/utils';
import { useAccounts } from '../utils/hooks';
import GlossaryGuide from '../utils/glossary-guide';
import { useChainStore } from './popup';
import { createCrtName } from './chain-new-page';
import {getAddressFromKeyPemFile} from '../../web-sdk/glue';
import { constants } from 'buffer';
import { accountModeShortMap } from '../config/chain';






function AccountNewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {chain, initial} = location.state as {chain:Chain, initial:boolean};
  const accounts = useAccounts(chain.chainId);
  const {setChains,setSelectedChain,currentAccount,setCurrentAccount} = useChainStore();
  const [address,setAddress] =  useState('');
  const lackTLS = useMemo(()=>isLackTLSChain(chain),[chain])
  const {
    control,
    reset,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
  });
  const [loading, setLoading] = useState(false);
  const httpFailRef = useRef<typeof ConfirmModal>();
  const chainFailRef = useRef<typeof ConfirmModal>();
  const handleClick = useCallback(async () => {
    setLoading(true);
    const values = getValues() as AccountForm;
    const crtName = await createCrtName(values, chain.accountMode);
    const [userSignKeyFile,
      userSignCrtFile,
      userPublicKeyFile
    ] = await chainStorageUtils.uploadFiles([values.userSignKeyFile,
      values.userSignCrtFile, values.userPublicKeyFile]);

    // 未链接的http链验证
    if(chain.protocol==="HTTP" && !chain.version){
      try {
        await getChainVersion(`http${chain.tlsEnable?'s':''}://${chain.nodeIp}`)
      } catch (e) {
        console.log("getChainVersion error", e)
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
    
    try {
      const account: Account = chain.accountMode === 'public' ? {
        userSignKeyFile,
        userPublicKeyFile,
        name:values.name || trimFileNameSuffix(values.userSignKeyFile.name),
        crtName,
        address,
      } : {
        userSignKeyFile,
        userSignCrtFile,
        crtName,
        address,
        // 默认为证书文件名
        name:values.name || trimFileNameSuffix(values.userSignCrtFile.name),
        orgId: values.orgId,
      };
    

      if (isOfficialChain(chain) && !chain.version) {
        const res = await retryOfficialChain(values);
        if (res) {
          setSelectedChain(res.updatedChain);
          setChains(res.chains);
        } else {
          message.error({
            content: '开放测试网络连接失败',
          });
        }
      }else if(lackTLS){
        // TODO: 没有提供tls的情况， 链接失败怎么办
        const res = await updateChainTLS(chain, values);
        if (res) {
          setSelectedChain(res.updatedChain);
          setChains(res.chains);
        }
      }
      await chainStorageUtils.addChainAccount(chain.chainId, account);
      setLoading(false);
      if(!currentAccount){
        chainStorageUtils.setCurrentAccount(account.address).then((res)=>{
          setCurrentAccount(res);
        })
      }
    } catch (error) {
      message.error({
        content: '区块链网络连接失败,'+error,
      });
    }
    // 链接链失败是，继续添加账账户完成吗？
    navigate('/accounts');
  }, [chain,address]);

  const handleCancel = useCallback(() => {
    navigate('/accounts');
  }, []);

  // const updateAddressByCertFile = useCallback(async (file)=>{
  //   if(!file){
  //     return;
  //   }
  //   const cert = await file2Txt(file);
  //   setAddress(getAddressFromCertPem(cert));
  // },[]);
  const updateAddressByPuKeyFile = useCallback(async (file)=>{
    const addr = await getAddressFromKeyPemFile(file);
    setAddress(addr);
  },[]);

  useEffect(() => {
    if (accounts.length) {
      reset({
        orgId: accounts[0].orgId,
      });
    }
  }, [accounts]);

  return <DetailPage title={'导入链账户'} backUrl={'/accounts'}>
    {
      initial && <p className="body-tips">请导入“开放测试网络（${accountModeShortMap[chain.accountMode]}）”的链账户，完成初始化操作。</p>
    }
    <Form layout={'vertical'}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label={<GlossaryGuide title={'账户名称'}/>}>
            <Input
              size={'full'}
              {...field}
            />
          </Form.Item>
        )}
      />
      {
        chain.accountMode === 'permissionedWithCert' && <Controller
          control={control}
          rules={{
            validate: Validator.validateOrgId,
          }}
          name="orgId"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              message={fieldState.error?.message}
              label="用户所在组织ID"
            >
              <Input
                size={'full'}
                {...field}
              />
            </Form.Item>
          )}
        />
      }
      {
        chain.accountMode === 'permissionedWithCert' &&
        <Controller
          control={control}
          rules={{
            required: '请输入',
          }}
          name="userSignCrtFile"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              label="用户签名证书">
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
      }
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="userSignKeyFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="用户签名私钥">
            <UploadFile
              {...field}
              accept=".key"
              onSuccess={(key: File | null) => {
                setValue(field.name, key, {
                  shouldValidate: true,
                });
                updateAddressByPuKeyFile(key);
              }}
            />
          </Form.Item>
        )}
      />
      {
        chain.accountMode === 'public' &&
        <Controller
          control={control}
          name="userPublicKeyFile"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              label="用户公钥">
              <UploadFile
                {...field}
                accept=".key,.pem"
                onSuccess={(key: File | null) => {
                  setValue(field.name, key, {
                    shouldValidate: true,
                  });
                  updateAddressByPuKeyFile(key);
                }}
              />
            </Form.Item>
          )}
        />}
        {
          lackTLS && <>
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
        </>
      }
    </Form>
    <footer className={'mt-12n btn-group'}>
      <Button type={'weak'} onClick={handleCancel}>
        {initial?"稍后导入":"取消"}
      </Button>
      <Button type={'primary'} disabled={!isValid} onClick={handleClick} loading={loading}>
        确定导入
      </Button>
    </footer>
    <ConfirmModal title={'系统提示'} ref={httpFailRef} isHideConfirmBtn={true} cancelBtnText={"关闭"}>
      {'https请求失败，请检测tls证书是否被信任'}
      </ConfirmModal>
      <ConfirmModal title={'系统提示'} ref={chainFailRef} isHideConfirmBtn={true} cancelBtnText={"关闭"}>
        {'添加链配置失败，请检测长安链节点配置是否支持HTTP协议、TLS验证模式是否配置正确'}
      </ConfirmModal>
  </DetailPage>;
}

export default AccountNewPage;


