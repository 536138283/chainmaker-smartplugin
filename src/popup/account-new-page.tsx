import React from 'react';
import { Page } from '../utils/common';
import { Form } from 'tea-component';

function AccountNewPage() {
  return <Page showBack={true} backUrl={'/accounts'} title={'导入CA账户'}>
    <Form layout={'vertical'}>
      <Form.Item label={'区块链网络'}>
        <Form.Text>
        </Form.Text>
      </Form.Item>
    </Form>
  </Page>;
}

export default AccountNewPage;


