import React, { useCallback } from 'react';
import { Button, Form, Input, message } from 'tea-component';
import { useLocation, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import storageUtils from '../utils/storage';
import md5 from 'md5';
import { ProductGuideLink } from '../utils/common';

const { Password } = Input;

function LoginLockPage(props: {
  onClocked: () => void
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const tempOperationRes = location.state;

  const onClick = useCallback(async () => {
    let realPass = await storageUtils.getLogin();
    if (md5(getValues()['password']) !== realPass) {
      message.error({
        content: '密码错误',
      });
      return;
    }
    storageUtils.removeLoginLock();
    props.onClocked();
    if (tempOperationRes) {
      return navigate('/signature', {
        state: tempOperationRes,
      });
    }
    navigate('/chains');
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
                    },
                  }}
                  name="password"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'登录密码'} message={fieldState.error?.message}>
                      <Password rules={false} onPressEnter={onClick} size={'l'}
                                {...field}/>
                    </Form.Item>
                  }/>
    </Form>
    <footer>
      <Button type={'primary'} className={'btn-lg'} onClick={onClick} disabled={!isValid}>解锁</Button>
      <ProductGuideLink/>
    </footer>
  </div>;
}

export default LoginLockPage;
