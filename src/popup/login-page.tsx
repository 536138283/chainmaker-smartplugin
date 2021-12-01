import React, { useCallback } from 'react';
import { Button, Form, Input } from 'tea-component';
import { useNavigate } from 'react-router-dom';

function LoginPage() {
  const navigate = useNavigate();
  const onClick = useCallback(() => {
    navigate('/chains');
  }, []);
  return <div>
    <Form>
      <Form.Item label={'登录密码'}>
        <Input.Password rules={false}/>
      </Form.Item>
      <Form.Item label={'确认登录密码'}>
        <Input.Password rules={false}/>
      </Form.Item>
      <Button type={'primary'} onClick={onClick}>确定</Button>
    </Form>
  </div>;
}

export default LoginPage;
