import React, { useCallback, useEffect } from 'react';
import { Button, Form, Input, Select, Switch } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils, { Validator } from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Account, AccountForm, Chain, ChainForm } from '../utils/interface';
import { Page } from '../utils/common';
import { accountModeOptions, pick, uploadCerts } from '../utils/utils';
import { useChains } from '../utils/hooks';

function ChainNewPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
    trigger,
    reset,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      tlsEnable: true,
      accountMode: 'PermissionedWithCert',
    } as any,
  });
  const navigate = useNavigate();

  const chains = useChains();
  const handleClick = useCallback(async () => {
    const values = getValues() as (ChainForm & AccountForm);
    const [userSignKeyFile,
      userSignCrtFile,
    ] = await storageUtils.uploadFiles([
      values.userSignKeyFile,
      values.userSignCrtFile]);

    const chain: Chain = {
      ...pick(values, ['chainId', 'chainName', 'nodeIp', 'orgId', 'tlsEnable', 'accountMode']),
      userTLSKeyFile: null,
      userTLSCrtFile: null,
    };
    if (chain.tlsEnable) {
      const { crtFileName, keyFileName } = await uploadCerts(values.userTLSKeyFile, values.userTLSCrtFile);
      chain.userTLSCrtFile = crtFileName;
      chain.userTLSKeyFile = keyFileName;
    }
    const account: Account = {
      userSignKeyFile,
      userSignCrtFile,
      name: values.userSignCrtFile.name,
    };

    await Promise.all([
      storageUtils.addChain(chain),
      storageUtils.addChainAccount(chain.chainId, account),
    ]);
    navigate('/chains');
  }, []);

  const tlsEnable: ChainForm['tlsEnable'] = useWatch({ name: 'tlsEnable', control });
  const accountMode: ChainForm['accountMode'] = useWatch({ name: 'accountMode', control });

  useEffect(() => {
    trigger(['userTLSKeyFile', 'userTLSCrtFile']);
  }, [tlsEnable]);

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
            message={fieldState.error?.message}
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
            const validateRes = Validator.validateChainId(value);
            if (validateRes) {
              return validateRes;
            }
            if (chains.some(item => item.chainId === value)) {
              return '已添加过该链';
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
        name="accountMode"
        render={({ field, fieldState }) => (
          <Form.Item
            status={formUtils.getStatus({
              fieldState,
              isValidating,
              isSubmitted,
            })}
            message={fieldState.error?.message}
            label="账户模式">
            <Select
              size={'full'}
              appearance="button"
              options={accountModeOptions}
              placeholder="请选择身份模式"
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
            label="用户签名私钥文件">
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
        accountMode === 'PermissionedWithCert' &&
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
              label="用户签名证书文件">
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
      } <Controller
      control={control}
      rules={{
        validate: Validator.validateNodeIP,
      }}
      name="nodeIp"
      render={({ field, fieldState }) => (
        <Form.Item
          status={formUtils.getStatus({
            fieldState,
            isValidating,
            isSubmitted,
          })}
          message={fieldState.error?.message}
          label="节点IP和端口"
        >
          <Input
            size={'full'}
            placeholder={'127.0.0.1:8080'}
            {...field}
          />
        </Form.Item>
      )}
    />
      {
        accountMode === 'PermissionedWithCert' &&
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
      } {
      accountMode === 'PermissionedWithCert' && tlsEnable && <>
        <Controller
          control={control}
          rules={{
            required: '请输入',
          }}
          name="userTLSKeyFile"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              label="用户TLS私钥文件">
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
          name="userTLSCrtFile"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              label="用户TLS证书文件">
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
