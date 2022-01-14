import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Button, Form, Input, Select } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { Chain } from '../utils/interface';
import { useAccounts, useChains } from '../utils/hooks';
import { Page, SignatureConfirmModal } from '../utils/common';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreateUserContractRequest, ExtensionResponse, InvokeUserContractRequest } from '../event-page';
import { createContract, invokeContract } from '../utils/utils';

function SignaturePage() {
  const location = useLocation();
  const contractRequest: (CreateUserContractRequest | InvokeUserContractRequest) & Pick<ExtensionResponse, 'eventId'> = location.state;
  const navigate = useNavigate();
  const {
    control,
    setValue,
    formState: { isValidating, isSubmitted, isValid },
  } = useForm({
    mode: 'onBlur',
  });

  const selectedChainId: Chain['chainId'] = useWatch({ name: 'chainId', control });
  const selectedAccountIdx: string = useWatch({ name: 'accountId', control });

  const chains: Chain[] = useChains();
  const accounts = useAccounts(selectedChainId);

  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);


  const accountOptions = useMemo(() => {
    return accounts.map((item, index) => ({
      value: String(index),
      text: item.name,
    }));
  }, [accounts]);

  const signatureConfirmRef = useRef();

  const onSubmit = useCallback(() =>
    // @ts-ignore
    signatureConfirmRef.current.show({
      confirm: async () => {
        try {
          if (contractRequest.operation === 'createUserContract') {
            await createContract(selectedChainId, accounts[+selectedAccountIdx], contractRequest.body, contractRequest.eventId);
          } else {
            await invokeContract(selectedChainId,
              accounts[+selectedAccountIdx], contractRequest.body, contractRequest.eventId);
          }
          navigate('/tx-logs');
        } catch (e) {
        }
      },
    }), [contractRequest, selectedChainId, accounts, selectedAccountIdx]);

  useEffect(() => {
    if (chains.length) {
      setValue('chainId', String(chains[0].chainId));
    }
  }, [chains]);

  useEffect(() => {
    if (accounts.length) {
      setValue('accountId', String(0), { shouldValidate: true });
    }
  }, [accounts]);

  return <Page showBack={false} bordered={false} className={'signature'}>
    <img className={'login-img'} src={'./logo.png'} alt={''}/>
    <Form layout={'vertical'}>
      <Form.Item
        label="待签名信息">
        <Input
          size={'full'}
          readOnly
          multiline
          defaultValue={JSON.stringify(contractRequest)}
        />
      </Form.Item>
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
            label="选择区块链"
          >
            <Select
              appearance="button"
              options={options}
              placeholder="请选择区块链网络"
              size={'full'}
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
            label="选择账户">
            <Select
              size={'full'}
              appearance="button"
              options={accountOptions}
              placeholder="请选择证书账户"
              {...field}
            />
          </Form.Item>
        )}
      />
    </Form>
    <div className={'placeholder'}/>
    <footer>
      <Button type={'primary'} className={'btn-lg'} disabled={!isValid} onClick={onSubmit}>确认签名</Button>
      <div className={'mt-2n'}>
        产品使用说明
      </div>
    </footer>
    <SignatureConfirmModal ref={signatureConfirmRef}/>
  </Page>;
}

export default SignaturePage;


