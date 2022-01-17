import React, { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { Button, Form, Input, Select } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { useAccounts } from '../utils/hooks';
import { SignatureConfirmModal } from '../utils/common';
import { useLocation, useNavigate } from 'react-router-dom';
import { CreateUserContractRequest, ExtensionResponse, InvokeUserContractRequest } from '../event-page';
import { createContract, invokeContract } from '../utils/utils';
import { AppContext } from './popup';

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

  const selectedAccountIdx: string = useWatch({ name: 'accountId', control });
  const selectedChain = useContext(AppContext).selectedChain;

  const accounts = useAccounts(selectedChain?.chainId);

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
            await createContract(selectedChain.chainId, accounts[+selectedAccountIdx], contractRequest.body, contractRequest.eventId);
          } else {
            await invokeContract(selectedChain.chainId,
              accounts[+selectedAccountIdx], contractRequest.body, contractRequest.eventId);
          }
          navigate('/tx-logs');
        } catch (e) {
        }
      },
    }), [contractRequest, selectedChain, accounts, selectedAccountIdx]);

  useEffect(() => {
    if (accounts.length) {
      setValue('accountId', String(0), { shouldValidate: true });
    }
  }, [accounts]);

  return <>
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
              appearance="default"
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
  </>;
}

export default SignaturePage;


