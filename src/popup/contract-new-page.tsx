import React, { useCallback, useEffect, useMemo } from 'react';
import { Chain, UserContract } from '../utils/interface';
import { Page } from '../utils/common';
import { Button, Form, Select } from 'tea-component';
import { useAccounts, useChains } from '../utils/hooks';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useNavigate } from 'react-router-dom';
import { createContract } from '../utils/utils';

/**
 * 创建合约-测试页面
 */
function ContractNewPage() {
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
  const navigate = useNavigate();

  useEffect(() => {
    setValue('accountId', null, {
      shouldValidate: true,
    });
  }, [selectedChainId]);

  const handleClick = useCallback(async () => {
    await createContract(selectedChainId, accounts[+selectedAccountId], getValues() as UserContract);
    navigate('/tx-logs');
  }, [selectedChainId, selectedAccountId]);

  return <Page showBack={true} backUrl={'/chains'} title={'创建合约'}>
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
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="contractFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="合约文件">
            <UploadFile
              {...field}
              accept=".wasm,.bin"
              onSuccess={(key: File | null) => {
                setValue(field.name, key, {
                  shouldValidate: true,
                });
              }}
            />
          </Form.Item>
        )}
      />
      <Button type={'primary'} disabled={!isValid} onClick={handleClick}>
        创建合约
      </Button>
    </Form>
  </Page>;
}

export default ContractNewPage;


