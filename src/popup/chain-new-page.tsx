import React, { useCallback, useEffect } from 'react';
import { Button, Form, Input, Select, Switch } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import formUtils, { Validator } from '../utils/form-utils';
import { UploadFile } from '../utils/upload-file';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Account, AccountForm, Chain, ChainForm } from '../utils/interface';
import { DetailPage } from '../utils/common';
import { accountModeOptions, getChainConfig, pick, readNameFromCert, uploadCerts } from '../utils/utils';
import { useChainStore } from './popup';

function ChainNewPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    setValue,
    trigger,
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      tlsEnable: true,
      hostName: 'chainmaker.org',
      accountMode: 'permissionedWithCert',
    } as any,
  });
  const navigate = useNavigate();
  const chains = useChainStore(state => state.chains);
  const setChains = useChainStore(state => state.setChains);
  const setSelectedChain = useChainStore(state => state.setSelectedChain);
  const initialized = useChainStore(state => state.initialized);
  const setInitialized = useChainStore(state => state.setInitialized);

  const tlsEnable: ChainForm['tlsEnable'] = useWatch({ name: 'tlsEnable', control });
  const accountMode: ChainForm['accountMode'] = useWatch({ name: 'accountMode', control });

  const handleCancel = useCallback(() => {
    navigate('/chains');
  }, []);

  const handleClick = useCallback(async () => {
    const values = getValues() as (ChainForm & AccountForm);
    const [userSignKeyFile,
      userSignCrtFile,
    ] = await storageUtils.uploadFiles([
      values.userSignKeyFile,
      values.userSignCrtFile,
    ]);

    const chain: Chain = {
      ...pick(values, ['chainId', 'chainName', 'nodeIp', 'tlsEnable', 'accountMode', 'hostName']),
      userTLSKeyFile: null,
      userTLSCrtFile: null,
      nodeTLSCrtFile: null,
      version: null,
    };
    if (chain.tlsEnable) {
      const { crtFileName, keyFileName, nodeCrtFileName } = await uploadCerts(
        values.userTLSKeyFile,
        values.userTLSCrtFile,
        values.nodeTLSCrtFile);
      chain.userTLSCrtFile = crtFileName;
      chain.userTLSKeyFile = keyFileName;
      chain.nodeTLSCrtFile = nodeCrtFileName;
    }
    const account: Account = {
      userSignKeyFile,
      userSignCrtFile,
      crtName: await readNameFromCert(values.userSignCrtFile),
      // 默认为证书文件名
      name: values.userSignCrtFile.name,
      orgId: values.orgId,
    };
    const chainConfig: { version: string } = await getChainConfig(chain, values.userSignKeyFile, values.userSignCrtFile, account.orgId);

    debugger;

    chain.version = chainConfig.version;
    const [chains] = await Promise.all([
      storageUtils.addChain(chain),
      storageUtils.addChainAccount(chain.chainId, account),
    ]);
    setChains(chains);
    // 自动选链
    if (chains.length === 1) {
      setSelectedChain(chains[0]);
      storageUtils.setSelectedChain(chains[0]);
    }
    if (initialized) {
      navigate('/chains');
    } else {
      setInitialized(true);
      navigate('/signature');
    }
  }, [initialized]);

  useEffect(() => {
    trigger(['userTLSKeyFile', 'userTLSCrtFile', 'hostName']);
  }, [tlsEnable]);

  return <><DetailPage title={'添加区块链网络'} backUrl={'/chains'}>
    <Form layout={'vertical'}>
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
            label="区块链ID"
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
      /> <Controller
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
          label="用户所在组织ID"
        >
          <Input
            size={'full'}
            {...field}
          />
        </Form.Item>
      )}
    />
      {
        accountMode === 'permissionedWithCert' &&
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
      {
        accountMode === 'permissionedWithCert' &&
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
      }

      {
        accountMode === 'permissionedWithCert' && tlsEnable && <>
          <Controller
            control={control}
            rules={{
              required: '请输入',
            }}
            name="nodeTLSCrtFile"
            render={({ field, fieldState }) => (
              <Form.Item
                status={formUtils.getStatus({
                  fieldState,
                  isValidating,
                  isSubmitted,
                })}
                label="节点TLS证书">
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
            name="hostName"
            render={({ field }) => (
              <Form.Item
                label="TLS hostname">
                <Input
                  placeholder={'chainmaker.org'}
                  size={'full'}
                  {...field}
                /> </Form.Item>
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
                label="用户TLS证书">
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
            name="userTLSKeyFile"
            render={({ field, fieldState }) => (
              <Form.Item
                status={formUtils.getStatus({
                  fieldState,
                  isValidating,
                  isSubmitted,
                })}
                label="用户TLS私钥">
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
        </>
      }
    </Form>
    {
      initialized === false ? <>
        <Button type={'primary'} disabled={!isValid} onClick={handleClick} className={'mt-12n btn-lg'}>
          完成
        </Button>
      </> : <footer className={'mt-12n btn-group'}>
        <Button type={'weak'} onClick={handleCancel}>
          取消
        </Button>
        <Button type={'primary'} disabled={!isValid} onClick={handleClick}>
          添加
        </Button>
      </footer>
    }

  </DetailPage></>;
}

export default ChainNewPage;
