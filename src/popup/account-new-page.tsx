import React, { useCallback } from 'react';
import { Page } from '../utils/common';
import { Button, Form, Input } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { Account, AccountForm, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { useLocation, useNavigate } from 'react-router-dom';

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
    const [userSignKeyFile,
      userSignCrtFile,
    ] = await storageUtils.uploadFiles([values.userSignKeyFile, values.userSignCrtFile]);
    const account: Account = {
      name: values.name || values.userSignCrtFile.name,
      userSignKeyFile,
      userSignCrtFile,
    };
    await storageUtils.addChainAccount(chain.chainId, account);
    navigate('/accounts');
  }, [chain]);

  return <Page showBack={true} backUrl={'/accounts'} title={'导入账户'}>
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
            label="用户私钥文件">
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
      {
        chain.accountMode === 'PermissionedWithCert' &&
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
              label="用户证书文件">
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
      }    </Form>
    <Button type={'primary'} className={'btn-lg'} disabled={!isValid} onClick={handleClick}>
      完成
    </Button>
  </Page>;
}

export default AccountNewPage;


