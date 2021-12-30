import React from 'react';
import { Page } from '../utils/common';
import { useTxLogs } from '../utils/hooks';
import { List } from 'tea-component';

function TxLogsPage() {

  const logs = useTxLogs();

  return <Page title={'签名记录'} showBack={true} backUrl={'/signature'}>
    <List className={'chains'}>
      {
        logs.map((item, index) => {
          return <List.Item key={item.txId}>
            <div className={'chains-item'}>
              <div>
                {item.txId}
              </div>
            </div>
          </List.Item>;
        })
      }
    </List>
  </Page>;
}

export default TxLogsPage;
