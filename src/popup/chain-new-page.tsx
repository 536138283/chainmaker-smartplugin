import React, { useCallback } from 'react';
import { Form, Input, Button } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Account, Chain } from '../utils/interface';
import { Page } from '../utils/common';
import { omit, pick } from '../utils/utils';


function ChainNewPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
  });
  const navigate = useNavigate();
  const handleClick = useCallback(async () => {
    const values = getValues() as (Chain & Account);
    const chain: Chain = omit(values, ['type', 'userKeyFile', 'userCrtFile']);
    const account: Account = pick(values, ['type', 'userKeyFile', 'userCrtFile']);
    await Promise.all([storageUtils.addChain(chain), storageUtils.addChainAccount(chain.chainId, account)]);
    navigate('/chains');
  }, []);

  return <Page title={'添加区块链网络'} backUrl={'/chains'} showBack>
    <Form.Title>添加区块链网络</Form.Title>
    <Form layout={'vertical'}>
      <Controller
        control={control}
        rules={{
          required: '请输入',
        }}
        name="chainName"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="区块链网络名称"

          >
            <Input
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
        name="chainId"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="链ID"

          >
            <Input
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
        name="orgId"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="组织ID"

          >
            <Input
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
        name="userKeyFile"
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
              onSuccess={(key: string | null) => {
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
        name="userCrtFile"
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
              onSuccess={(key: string | null) => {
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
        name="nodeIp"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="节点IP和端口"

          >
            <Input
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
        name="nodeTrustRootCrtFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="节点根证书文件">
            <UploadFile
              {...field}
              accept=".crt"
              onSuccess={(key: string | null) => {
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
        name="nodeKeyFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="节点私钥文件">
            <UploadFile
              {...field}
              accept=".key"
              onSuccess={(key: string | null) => {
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
        name="nodeCrtFile"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="节点证书文件">
            <UploadFile
              {...field}
              accept=".crt"
              onSuccess={(key: string | null) => {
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
        name="nodeTlsHostName"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            label="TLS Hostname">
            <Input
              {...field}
            />
          </Form.Item>
        )}
      />
    </Form>
    <Button type={'primary'} disabled={!isValid} onClick={handleClick}>
      完成
    </Button>
  </Page>;
}

export default ChainNewPage;
