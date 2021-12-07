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

  return <div>
    <Form>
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
        required: '请输入',
      }}
                  name="confirmPassword"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'确认登录密码'}>
                      <Input.Password rules={false}  {...field}/>
                    </Form.Item>
                  }/>
      <Button type={'primary'} onClick={onClick} disabled={!isValid}>确定</Button>
    </Form>
  </div>;
}

export default LoginPage;
