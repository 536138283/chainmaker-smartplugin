import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Page } from '../utils/common';
import { Form } from 'tea-component';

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
      <Form.Item label={'区块链网络名称'}>
        <Form.Text>
          {
            chain.chainName
          }
        </Form.Text>
      </Form.Item>
      <Form.Item label={'链ID'}>
        <Form.Text>
          {
            chain.chainId
          }
        </Form.Text>
      </Form.Item>
      <Form.Item label={'组织ID'}>
        <Form.Text>
          {
            chain.orgId
          }
        </Form.Text>
      </Form.Item>
      <Form.Item label={'节点IP和端口'}>
        <Form.Text>
          {
            chain.nodeIp
          }
        </Form.Text>
      </Form.Item>
      <Form.Item label={'TLS Hostname'}>
        <Form.Text>
          {
            chain.nodeTlsHostName
          }
        </Form.Text>
      </Form.Item>
    </Form>

  </Page>;
}

export default ChainDetailPage;


