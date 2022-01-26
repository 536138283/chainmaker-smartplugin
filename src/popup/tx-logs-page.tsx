import React from 'react';
import { useTxLogs } from '../utils/hooks';
import { Text } from 'tea-component';
import { useChainStore } from './popup';
import { Status } from 'tea-component/es';
import { DetailPage, ReadonlyFormItem } from '../utils/common';
import { formatDate } from '../utils/utils';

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
                    <div className={'status'}>
                      <Text theme={item.code === 0 ? 'success' : 'danger'}>
                        {item.code === 0 ? '上链成功' : '上链失败'}
                      </Text>
                    </div>
                    <div className={'datetime'}>
                      {
                        formatDate(new Date(item.timestamp * 1000))
                      }
                    </div>
                  </div>
                  <div className={'flex meta-layout'}>
                    <div>
                      {item.accountName}
                    </div>
                    <div>
                    </div>
                  </div>
                  <ReadonlyFormItem text={item.txId} theme={'transparent'}/></div>
              </div>;
            })
          }
        </div>
    }
  </DetailPage></>;
}

export default TxLogsPage;
