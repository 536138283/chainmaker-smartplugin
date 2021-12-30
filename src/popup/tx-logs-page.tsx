import React from 'react';
import { Page } from '../utils/common';
import { useTxLogs } from '../utils/hooks';
import { Form, Text } from 'tea-component';

function TxLogsPage() {

  const logs = useTxLogs();

  return <Page title={'签名记录'} showBack={true} backUrl={'/signature'}>
    <div>
      {
        logs.map((item) => {
          return <div key={item.txId}>
            <div className={'txlogs-item'}>
              <div className={'flex meta-layout'}>
                <div>
                  区块链网络:{item.chainName}
                </div>
                <div>
                  2021.12.30
                </div>
              </div>
              <div className={'flex meta-layout'}>
                <div>
                  签名账户:{item.accountName}
                </div>
                <div>
                  <Text theme={item.code === 0 ? 'success' : 'danger'}>
                    {item.code === 0 ? '交易成功' : '交易失败'}
                  </Text>
                </div>
              </div>
              <Form.Text>
                {item.txId}
              </Form.Text>
            </div>
          </div>;
        })
      }
    </div>
  </Page>;
}

export default TxLogsPage;
