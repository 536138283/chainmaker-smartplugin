/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useState } from 'react';
import { DetailPage } from '../utils/common';
import { Button, Form, Input, message } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils, { Validator } from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { Account, AccountForm, Chain } from '../utils/interface';
import chainStorageUtils from '../utils/storage';
import { useLocation, useNavigate } from 'react-router-dom';
import { isOfficialChain, readNameFromCert, retryOfficialChain, trimFileNameSuffix } from '../utils/utils';
import { useAccounts } from '../utils/hooks';
import GlossaryGuide from '../utils/glossary-guide';
import { useChainStore } from './popup';

function AccountNewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const chain = location.state as Chain;
  const accounts = useAccounts(chain.chainId);
  const setChains = useChainStore(state => state.setChains);
  const setSelectedChain = useChainStore(state => state.setSelectedChain);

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

  const handleClick = useCallback(async () => {
    setLoading(true);
    const values = getValues() as AccountForm;
    const crtName = await readNameFromCert(values.userSignCrtFile);
    const [userSignKeyFile,
      userSignCrtFile,
    ] = await chainStorageUtils.uploadFiles([values.userSignKeyFile, values.userSignCrtFile]);
    const account: Account = {
      name: values.name || trimFileNameSuffix(values.userSignCrtFile.name),
      orgId: values.orgId,
      crtName,
      userSignKeyFile,
      userSignCrtFile,
    };
    await chainStorageUtils.addChainAccount(chain.chainId, account);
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
    }
    setLoading(false);
    navigate('/accounts');
  }, [chain]);

  const handleCancel = useCallback(() => {
    navigate('/accounts');
  }, []);

  useEffect(() => {
    if (accounts.length) {
      reset({
        orgId: accounts[0].orgId,
      });
    }
  }, [accounts]);

  return <DetailPage title={'添加链账户'} backUrl={'/accounts'}>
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
              }}
            />
          </Form.Item>
        )}
      />
    </Form>
    <footer className={'mt-12n btn-group'}>
      <Button type={'weak'} onClick={handleCancel}>
        取消
      </Button>
      <Button type={'primary'} disabled={!isValid} onClick={handleClick} loading={loading}>
        添加
      </Button>
    </footer>
  </DetailPage>;
}

export default AccountNewPage;


