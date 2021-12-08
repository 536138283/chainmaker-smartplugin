import React, { useCallback, useEffect, useState } from 'react';
import { Button, List, Text } from 'tea-component';
import { useNavigate } from 'react-router-dom';
import storageUtils from '../utils/storage';
import { Chain } from '../utils/interface';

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

  return <div>
    <List>
      {
        chains.map((item, index) => {
          return <List.Item key={item.chainId}>
            <div>
              {item.chainName}({item.chainId})
            </div>
            <Button type={'link'} onClick={() => gotoDetail(item)} className={'tea-mr-1n'}>
              详情
            </Button>
            <Button type={'link'} onClick={() => handleDeleteChain(index)}>
              删除
            </Button>
          </List.Item>;
        })
      }
    </List>
    <Button onClick={gotoClick}>添加区块链网络</Button>
  </div>;
}

export default ChainsPage;
