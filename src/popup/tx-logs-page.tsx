/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo } from 'react';
import { useTxLogs } from '../utils/hooks';
import { Text } from 'tea-component';
import { useChainStore } from './popup';
import { Status } from 'tea-component/es';
import { DetailPage, ReadonlyFormItem } from '../utils/common';
import { formatDate } from '../utils/utils';
import { FixedSizeList } from 'react-window';
import { TxLog } from '../utils/interface';

const Row = (logs: TxLog[]) => memo(({ index, style }: { index: number; style: CSSProperties }) => {
  const item = logs[index];
  return <div key={index} style={style}>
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
});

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
        : <FixedSizeList height={430}
                         itemCount={logs.length}
                         itemSize={132}
                         width={'100%'}
                         className={'txlogs-vtable'}>
          {
            Row(logs)
          }
        </FixedSizeList>
    }
  </DetailPage></>;
}

export default TxLogsPage;
