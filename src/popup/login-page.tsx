/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import chainStorageUtils from '../utils/storage';
import { ProductGuideLink } from '../utils/common';
import { useChainStore } from './popup';
import formUtils from '../utils/form-utils';

const { Password } = Input;

function LoginPage({ onLogged }: {
  onLogged: () => void
}) {
  const navigate = useNavigate();
  const setInitialized = useChainStore(state => state.setInitialized);

  const onClick = useCallback(() => {
    chainStorageUtils.setLogin(getValues()['password']).then(() => {
      onLogged();
      setInitialized(false);
      navigate('/chains/new');
    });
  }, []);

  const {
    control,
    formState: { isValid, isSubmitted, isValidating },
    getValues,
  } = useForm({
    mode: 'onBlur',
  });

  return <div className={'login'}>
    <img className={'login-img'} src={'./img/logo.png'} alt={''}/>
    <div className={'tip'}>欢迎使用ChainMaker SmartPlugin</div>
    <Form layout={'vertical'} className={'mt-8n'}>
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
                    <Form.Item label={'登录密码'} message={fieldState.error?.message}
                               status={formUtils.getStatus({ fieldState, isSubmitted, isValidating })}>
                      <Password placeholder={'请输入6-16位字母和数字组合'} rules={false} size={'l'}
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
                    <Form.Item label={'确认密码'} message={fieldState.error?.message}
                               status={formUtils.getStatus({ fieldState, isSubmitted, isValidating })}>
                      <Password rules={false} onPressEnter={onClick} {...field} size={'l'}/>
                    </Form.Item>
                  }/>
    </Form>
    <div className={'flex-grow'}/>
    <footer>
      <Button type={'primary'} className={'btn-lg'} onClick={onClick} disabled={!isValid}>下一步</Button>
      <ProductGuideLink/>
    </footer>
  </div>;
}

export default LoginPage;
