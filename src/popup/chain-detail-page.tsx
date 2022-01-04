import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Page } from '../utils/common';
import { Copy, Form } from 'tea-component';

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
  useEffect(() => {
    storageUtils.getUploadFile(chain.nodeTrustRootCrtFile).then(res => {
      console.log(res);
    });
  }, []);
  return <Page showBack={true} backUrl={'/chains'} title={'详情'}>
    <Form layout={'vertical'}>
      <ReadonlyFormItem label={'区块链网络名称'} text={chain.chainName}/>
      <ReadonlyFormItem label={'链ID'} text={chain.chainId}/>
      <ReadonlyFormItem label={'组织ID'} text={chain.orgId}/>
      <ReadonlyFormItem label={<>
        <div>
          节点IP和端口
        </div>
        {chain.tlsEnable && <img src="/ssl-icon.svg" className={'badge-img tea-mr-1n'}/>}
      </>} text={chain.nodeIp}/>
    </Form>
  </Page>;
}

export default ChainDetailPage;


