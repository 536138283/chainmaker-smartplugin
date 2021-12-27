import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import storageUtils from '../utils/storage';

function LoginPage() {
  const navigate = useNavigate();
  const onClick = useCallback(() => {
    storageUtils.setLogin(getValues()['password']).then(() => {
      navigate('/chains');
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
    <img className={'login-img'} src={'./logo.png'} alt={''}/>
    <div className={'tip mt-1n'}>欢迎使用ChainMaker SmartPlug</div>
    <Form layout={'vertical'} className={'tea-mt-5n'}>
      <Controller control={control}
                  rules={{
                    required: '请输入',
                  }}
                  name="password"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'登录密码'}>
                      <Input.Password rules={false}

                                      {...field}/>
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
                    <Form.Item label={'确认密码'} message={fieldState.error?.message}>
                      <Input.Password rules={false}  {...field}/>
                    </Form.Item>
                  }/>
    </Form>
    <footer>
      <Button type={'primary'} className={'next-btn'} onClick={onClick} disabled={!isValid}>下一步</Button>
      <div className={'mt-4n'}>
        产品使用说明
      </div>
    </footer>
  </div>;
}

export default LoginPage;
