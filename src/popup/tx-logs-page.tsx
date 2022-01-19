import React from 'react';
import { useTxLogs } from '../utils/hooks';
import { Text } from 'tea-component';
import { ReadonlyFormItem } from './chain-detail-page';
import { useChainStore } from './popup';
import { Status } from 'tea-component/es';
import { DetailPage } from '../utils/common';

function TxLogsPage() {
  const chainSelected = useChainStore(state => state.selectedChain);
  const logs = useTxLogs(chainSelected?.chainId);

  return <><DetailPage title={'签名记录'} backUrl={'/signature'}>
    {
      logs.length === 0 ? <Status
          icon={'blank'}
          size={'l'}
          title={'暂无签名记录'}
        />
        : <div>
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
    }
  </DetailPage></>;
}

export default TxLogsPage;
