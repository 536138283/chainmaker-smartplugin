import React, { useCallback } from 'react';
import { DetailPage } from '../utils/common';
import { Button, Form, Input } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { Account, AccountForm, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { useLocation, useNavigate } from 'react-router-dom';
import { readNameFromCert } from '../utils/utils';

function AccountNewPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const chain: Chain = location.state;
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
  });
  const handleClick = useCallback(async () => {
    const values = getValues() as AccountForm;
    const crtName = await readNameFromCert(values.userSignCrtFile);
    const [userSignKeyFile,
      userSignCrtFile,
    ] = await storageUtils.uploadFiles([values.userSignKeyFile, values.userSignCrtFile]);
    const account: Account = {
      name: values.name || values.userSignCrtFile.name,
      crtName,
      userSignKeyFile,
      userSignCrtFile,
    };
    await storageUtils.addChainAccount(chain.chainId, account);
    navigate('/accounts');
  }, [chain]);

  const handleCancel = useCallback(() => {
    navigate('/accounts');
  }, []);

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
            label="账户名称">
            <Input
              size={'full'}
              {...field}
            />
          </Form.Item>
        )}
      />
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
    <footer className={'mt-2n btn-group'}>
      <Button type={'weak'} onClick={handleCancel}>
        取消
      </Button>
      <Button type={'primary'} disabled={!isValid} onClick={handleClick}>
        添加
      </Button>
    </footer>
  </DetailPage>;
}

export default AccountNewPage;


