import React, { useCallback, useEffect } from 'react';
import { Page } from '../utils/common';
import { Button, Form, Input } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils from '../utils/form-utils';
import { Setting } from '../utils/interface';
import storageUtils from '../utils/storage';
import { message } from 'tea-component/es';

function SettingPage() {
  const {
    control,
    formState: { isValidating, isSubmitted, isValid },
    getValues,
    reset,
  } = useForm({
    mode: 'onBlur',
  });
  const handleClick = useCallback(async () => {
    const values = getValues() as Setting;
    storageUtils.setSetting(values);
    message.success({
      content: '保存成功',
    });
  }, []);

  useEffect(() => {
    storageUtils.getSetting().then(res => {
      res && reset(res);
    });
  }, []);

  return <Page showBack={false} title={'设置'}>
    <div className={'flex-grow'}>
      <Form layout={'vertical'} className={'btn-lg'}>
        <Controller
          control={control}
          name="proxyHostname"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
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
          name="proxyHostnameTls"
          render={({ field, fieldState }) => (
            <Form.Item
              status={formUtils.getStatus({
                fieldState,
                isValidating,
                isSubmitted,
              })}
              label="代理地址TLS">
              <Input
                size={'full'}
                {...field}
              />
            </Form.Item>
          )}
        />
      </Form>
    </div>
    <footer>
      <Button type={'primary'} className={'btn-lg'} disabled={!isValid} onClick={handleClick}>
        保存
      </Button>
    </footer>
  </Page>;
}

export default SettingPage;


