import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import storageUtils from '../utils/storage';

const { Password } = Input;

function LoginPage({ setIsLoggedIn }: {
  setIsLoggedIn: (v: boolean) => void
}) {
  const navigate = useNavigate();
  const onClick = useCallback(() => {
    storageUtils.setLogin(getValues()['password']).then(() => {
      navigate('/chains');
      setIsLoggedIn(true);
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
    <div className={'tip mt-1n'}>欢迎使用ChainMaker SmartPlugin</div>
    <Form layout={'vertical'} className={'tea-mt-5n'}>
      <Controller control={control}
                  rules={{
                    required: '请输入',
                    validate: (password: string) => {
                      if (!password || !password.length) {
                        return '请输入密码';
                      }
                      const exp = /^[A-Za-z0-9]{6,16}$/;
                      if (!exp.test(password)) {
                        return '请输入6-16位字母和数字组合';
                      }
                      return undefined;
                    },
                  }}
                  name="password"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'登录密码'} message={fieldState.error?.message}>
                      <Password placeholder={'请输入6-16位字母和数字组合'} rules={false}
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
                      <Password rules={false} onPressEnter={onClick} {...field}/>
                    </Form.Item>
                  }/>
    </Form>
    <footer>
      <Button type={'primary'} className={'next-btn'} onClick={onClick} disabled={!isValid}>下一步</Button>
      <div className={'mt-4n text-blue'}>
        产品使用说明
      </div>
    </footer>
  </div>;
}

export default LoginPage;
