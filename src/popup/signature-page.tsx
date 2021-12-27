import React, { useMemo } from 'react';
import { Button, Form, Input, Select } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { Chain } from '../utils/interface';
import { useAccounts, useChains } from '../utils/hooks';
import { Page } from '../utils/common';

function SignaturePage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
  });
  const chains: Chain[] = useChains();
  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);

  const selectedChainId: Chain['chainId'] = useWatch({ name: 'chainId', control });
  const selectedAccountId = useWatch({ name: 'accountId', control });

  const accounts = useAccounts(selectedChainId);

  const accountOptions = useMemo(() => {
    return accounts.map((item, index) => ({
      value: String(index),
      text: item.name,
    }));
  }, [accounts]);

  return <Page showBack={false} bordered={false} className={'signature'}>
    <img className={'login-img'} src={'./logo.png'} alt={''}/>
    <div className={'tip mt-1n'}>已连接</div>
    <Form layout={'vertical'}>
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="chainId"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="区块链网络名称"
          >
            <Select
              appearance="button"
              options={options}
              placeholder="请选择区块链网络"
              {
                ...field
              }
            />
          </Form.Item>
        )}
      />
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="accountId"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="证书账户">
            <Select
              appearance="button"
              options={accountOptions}
              placeholder="请选择证书账户"
              {...field}
            />
          </Form.Item>
        )}
      />
    </Form>
    <footer>
      <Button type={'primary'} className={'next-btn'} disabled={!isValid}>确认签名</Button>
      <div className={'mt-4n'}>
        产品使用说明
      </div>
    </footer>
  </Page>;
}

export default SignaturePage;
