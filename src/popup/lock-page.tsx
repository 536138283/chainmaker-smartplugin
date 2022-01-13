import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useLocation, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import storageUtils from '../utils/storage';

function LoginLockPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const tempState = location.state;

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
                      <Input.Password placeholder={'请输入6-16位字母和数字组合'} rules={false}
                                      {...field}/>
                    </Form.Item>
                  }/>
    </Form>
    <footer>
      <Button type={'primary'} className={'next-btn'} onClick={onClick} disabled={!isValid}>确定</Button>
      <div className={'mt-4n'}>
        产品使用说明
      </div>
    </footer>
  </div>;
}

export default LoginLockPage;
