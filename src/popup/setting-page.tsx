import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmModal, Page } from '../utils/common';
import { Button, Form, Input } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils, { getHostName, Validator } from '../utils/form-utils';
import { Chain, Setting } from '../utils/interface';
import storageUtils, { initSettingValues } from '../utils/storage';
import { InputNumber, message } from 'tea-component/es';
import { useNavigate } from 'react-router-dom';

function SettingPage() {
  const deleteConfirmRef = useRef<typeof ConfirmModal>();
  const [selectedChainId, setSelectedChainId] = useState<Chain['chainId']>();

  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    reset,
  } = useForm({
    mode: 'onBlur',
  });
  const navigate = useNavigate();

  const handleClick = useCallback(async () => {
    const values = getValues() as Setting;
    const updateValues = {
      ...values,
      proxyHostname: getHostName(values.proxyHostname),
      proxyHostnameTls: getHostName(values.proxyHostnameTls),
    };
    storageUtils.setSetting(updateValues);
    reset(updateValues);
    message.success({
      content: '保存成功',
    });
  }, []);

  useEffect(() => {
    storageUtils.getSetting().then(res => {
      reset(res);
    });
  }, []);

  const resetClick = useCallback(() => {
    // @ts-ignore
    deleteConfirmRef.current.show({
      confirm: () => {
        storageUtils.clearData().then(() => {
          navigate('/');
        });
      },
    });
  }, []);

  return <>
    <div className={'flex-grow'}>
      <Form layout={'vertical'} className={'btn-lg'}>
        <Controller
          control={control}
          rules={{
            validate: Validator.validateHostname,
          }}
          name="proxyHostname"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              message={fieldState.error?.message}
              label="代理地址">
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
            validate: Validator.validateHostname,
          }}
          name="proxyHostnameTls"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              message={fieldState.error?.message}
              label="代理地址TLS">
              <Input
                size={'full'}
                {...field}
              />
            </Form.Item>
          )}
        />
        <Controller
          control={control}
          name="lockLife"
          render={({ field, fieldState }) => (
            <Form.Item
              label="解锁时间间隔">
              <InputNumber
                min={initSettingValues.lockLife}
                unit="分钟"
                {
                  ...field
                }
              />
            </Form.Item>
          )}
        />
        <Button type={'primary'} className={'btn-lg'} disabled={!isValid} onClick={handleClick}>
          保存
        </Button>
      </Form>
      <hr/>
      <Button type={'weak'} onClick={resetClick} className={'btn-lg'}>重置插件</Button>
    </div>
    <footer>
      v{chrome.runtime.getManifest().version}
    </footer>
    <ConfirmModal title={'重置插件'} ref={deleteConfirmRef}>
      {
        '确定重置'
      }
    </ConfirmModal>
  </>;
}

export default SettingPage;


