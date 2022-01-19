import React from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../utils/interface';
import { ChainPage, DetailPage } from '../utils/common';
import { Copy, Form } from 'tea-component';
import { accountModeOptions } from '../utils/utils';

export function ReadonlyFormItem({ label, text }: {
  text: string;
  label?: React.ReactNode;
}) {
  return <Form.Item label={label}>
    <Form.Text>
          <span className={'tea-mr-1n'}>
          {
            text
          }
          </span>
      <Copy text={text}/>
    </Form.Text></Form.Item>;
}

function ChainDetailPage() {
  const location = useLocation();
  const chain: Chain = location.state;
  return <DetailPage title={'区块链网络详情'} backUrl={'/chains'}>
    <Form layout={'vertical'}>
      <ReadonlyFormItem label={'区块链网络名称'} text={chain.chainName}/>
      <ReadonlyFormItem label={'区块链ID'} text={chain.chainId}/>
      <ReadonlyFormItem label={'区块链版本'} text={''}/>
      <ReadonlyFormItem label={'节点IP和端口'} text={chain.nodeIp}/>
      <ReadonlyFormItem label={'账户模式'} text={accountModeOptions.find(item => item.value === chain.accountMode).text}/>
      <ReadonlyFormItem label={'是否开启TLS'} text={chain.tlsEnable ? '开启' : '关闭'}/>
      <ReadonlyFormItem label={'组织ID'} text={chain.orgId}/>
      <ReadonlyFormItem label={'TLS hostname'} text={''}/>
    </Form>
  </DetailPage>;
}

export default ChainDetailPage;


