import React, { useState } from 'react';
import { ChainSelector, Page } from '../utils/common';
import { useTxLogs } from '../utils/hooks';
import { Form, Text } from 'tea-component';
import { Chain } from '../utils/interface';
import { ReadonlyFormItem } from './chain-detail-page';

function TxLogsPage() {
  const [chainSelected, setChainSelected] = useState<Chain>();

  const logs = useTxLogs(chainSelected);

  return <Page title={'签名记录'} showBack={true} backUrl={'/signature'}>
    <ChainSelector onChange={setChainSelected}/>
    <div>
      {
        logs.map((item) => {
          return <div key={item.txId}>
            <div className={'txlogs-item'}>
              <div className={'flex meta-layout'}>
                <div>
                </div>
                <div>
                  {
                    new Date(item.timestamp * 1000).toLocaleDateString('ko-KR')
                  }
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
              <ReadonlyFormItem text={item.txId}/></div>
          </div>;
        })
      }
    </div>
  </Page>;
}

export default TxLogsPage;
