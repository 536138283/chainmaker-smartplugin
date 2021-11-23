import React from 'react';
import { Button, Form, Input } from 'tea-component';

function LoginPage() {
  return <div>
    <Form>
      <Form.Item label={'登录密码'}>
        <Input/>
      </Form.Item>
      <Form.Item label={'确认登录密码'}>
        <Input/>
      </Form.Item>
      <Button type={'primary'}>确定</Button>
    </Form>
  </div>;
}

export default LoginPage;
