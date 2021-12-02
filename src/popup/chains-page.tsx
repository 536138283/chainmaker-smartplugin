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

  return <div>
    <List>
      {
        chains.map(item => {
          return <List.Item onClick={() => gotoDetail(item)}>
            {item.chainName}({item.chainId})
          </List.Item>;
        })
      }
    </List>
    <Button onClick={gotoClick}>添加区块链网络</Button>
  </div>;
}

export default ChainsPage;
