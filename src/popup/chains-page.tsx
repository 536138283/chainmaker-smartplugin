import React, { useCallback, useEffect, useState } from 'react';
import { Button, Icon, List, Text } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Chain } from '../utils/interface';
import { Page } from '../utils/common';

function ChainsPage() {
  const navigate = useNavigate();
  const gotoClick = useCallback(() => {
    navigate('/chains/new');
  }, []);

  const [chains, setChains] = useState<Chain[]>([]);

  useEffect(() => {
    storageUtils.getChains().then(res => {
      setChains(res);
    });
  }, []);

  const gotoDetail = useCallback((chain: Chain) => {
    navigate(`/chains/${chain.chainId}`, {
      state: chain,
    });
  }, []);

  const handleDeleteChain = useCallback((index: number) => {
    storageUtils.deleteChain(index).then(res => {
      setChains(res);
    });
  }, []);

  return <Page title={'区块链网络管理'} showBack={true} backUrl={'/signature'}>
    <List className={'chains'}>
      {
        chains.map((item, index) => {
          return <List.Item key={item.chainId}>
            <div className={'chains-item'}>
              <div className={'cursor'} onClick={() => gotoDetail(item)}>
                {item.chainName}
              </div>
              <Icon type="delete" onClick={() => handleDeleteChain(index)} title={'删除'}/>
            </div>
          </List.Item>;
        })
      }
    </List>
    <footer>
      <Button onClick={gotoClick} className={'btn-lg'} type={'primary'}>添加区块链网络</Button>
    </footer>
  </Page>;
}

export default ChainsPage;
