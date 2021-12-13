import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Account, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Page } from '../utils/common';
import { Button, Form, Input, Select } from 'tea-component';
import { useAccounts, useChains } from '../utils/hooks';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { SDK } from '../../web-sdk';

async function createContract(chainId: Chain['chainId']) {
  let chain = await storageUtils.getChain(chainId);
  new SDK();
}

/**
 * 创建合约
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

  const location = useLocation();
  const chains: Chain[] = useChains();
  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);

  const selectedChainId = useWatch({ name: 'chainId', control });

  const [accountSelected, setAccountSelected] = useState<number>();

  const accounts = useAccounts(selectedChainId);

  const accountOptions = useMemo(() => {
    return accounts.map((item, index) => ({
      value: String(index),
      text: item.userCrtFile,
    }));
  }, [accounts]);


  const handleClick = useCallback(() => {
    createContract(selectedChainId);
  }, [selectedChainId]);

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
        name="contract"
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
      <Button type={'primary'} disabled={!isValid} onClick={handleClick}>
        创建合约
      </Button>
    </Form>
  </Page>;
}

export default ContractNewPage;


