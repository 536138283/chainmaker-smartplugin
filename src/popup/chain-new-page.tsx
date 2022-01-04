import React, { useCallback } from 'react';
import { Button, Form, Input, Switch } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Account, AccountForm, Chain, ChainForm } from '../utils/interface';
import { Page } from '../utils/common';
import { pick } from '../utils/utils';
import { useChains } from '../utils/hooks';


function ChainNewPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      tlsEnable: true,
    } as any,
  });
  const navigate = useNavigate();

  const chains = useChains();
  const handleClick = useCallback(async () => {
    const values = getValues() as (ChainForm & AccountForm);
    const [userKeyFile,
      userCrtFile,
      nodeKeyFile,
      nodeCrtFile,
      nodeTrustRootCrtFile,
    ] = await storageUtils.uploadFiles([values.userKeyFile, values.userCrtFile,
      values.nodeKeyFile, values.nodeCrtFile, values.nodeTrustRootCrtFile]);
    const chain: Chain = {
      ...pick(values, ['chainId', 'chainName', 'nodeIp', 'orgId', 'tlsEnable']),
      nodeCrtFile,
      nodeKeyFile,
      nodeTrustRootCrtFile,
    };
    const account: Account = {
      type: 'PRIVATE',
      userCrtFile,
      userKeyFile,
      name: values.userCrtFile.name,
    };
    await Promise.all([
      storageUtils.addChain(chain),
      storageUtils.addChainAccount(chain.chainId, account)]);
    navigate('/chains');
  }, []);


  const tlsEnable: ChainForm['tlsEnable'] = useWatch({ name: 'tlsEnable', control });

  return <Page title={'添加区块链网络'} backUrl={'/chains'} showBack>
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
              size={'full'}
              {...field}
            />
          </Form.Item>
        )}
      />
      <Controller
        control={control}
        rules={{
          validate: (value) => {
            if (chains.some(item => item.chainId === value)) {
              return '已经添加过该链';
            }
            if (!value?.trim()) {
              return '请输入';
            }
          },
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
            message={fieldState.error?.message}
          >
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
              size={'full'}
              {...field}
            />
          </Form.Item>
        )}
      />
      <Controller
        control={control}
        name="tlsEnable"
        render={({ field }) => (
          <Form.Item
            label="是否开启TLS">
            <Switch
              {
                ...field
              }
            />
          </Form.Item>
        )}
      />
      {
        tlsEnable && <>
          <Controller
            control={control}
            rules={{
              required: true,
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
              required: true,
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
              required: true,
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
    <Button type={'primary'} disabled={!isValid} onClick={handleClick} className={'mt-2n'}>
      完成
    </Button>
  </Page>;
}

export default ChainNewPage;
