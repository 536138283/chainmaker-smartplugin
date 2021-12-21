import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import storageUtils from '../utils/storage';

function LoginPage({ onSuccess }: { onSuccess: () => void }) {
  const navigate = useNavigate();
  const onClick = useCallback(() => {
    storageUtils.setLogin(getValues()['password']).then(() => {
      navigate('/chains');
      onSuccess();
    });
  }, []);

  const {
    control,
    formState: { isValid },
    getValues,
  } = useForm({
    mode: 'onBlur',
  });

  return <div className={'login'}>
    <img src={'./logo.png'}/>
    <div className={'tip'}>欢迎使用ChainMaker SmartPlug</div>
    <Form layout={'vertical'} className={'tea-mt-5n'}>
      <Controller control={control} rules={{
        required: '请输入',
      }}
                  name="password"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'登录密码'}>
                      <Input.Password rules={false}  {...field}/>
                    </Form.Item>
                  }/>
      <Controller control={control} rules={{
        validate: (value) => {
          if (value !== getValues('password')) {
            return '两次密码输入不一致';
          }
          if (!value) {
            return '请输入';
          }
          return;
        },
      }}
                  name="confirmPassword"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'确认密码'}>
                      <Input.Password rules={false}  {...field}/>
                    </Form.Item>
                  }/>
      <Button type={'primary'} className={'next-btn tea-mt-5n'} onClick={onClick} disabled={!isValid}>下一步</Button>
    </Form>
    <footer>
      产品使用说明
    </footer>
  </div>;
}

export default LoginPage;
