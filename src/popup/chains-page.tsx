import React, { useCallback, useEffect, useState } from 'react';
import { Button, Text } from 'tea-component';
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

  return <div>
    <Text>
      暂无区块链网络
    </Text>
    {
      chains.map(item => {
        return <Text>
          {item.chainName}
        </Text>;
      })
    }
    <Button onClick={gotoClick}>添加区块链网络</Button>
  </div>;
}

export default ChainsPage;
