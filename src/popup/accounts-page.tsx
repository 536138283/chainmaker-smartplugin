import { useNavigate } from 'react-router-dom';
import React, { useCallback, useEffect, useState } from 'react';
import { Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Button, List } from 'tea-component';
import { Page } from '../utils/common';

function AccountsPage() {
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

  return <Page showBack={false} title={'账户管理'}>
    <List>
    </List>
    <Button onClick={gotoClick}>添加链账户</Button>
  </Page>;
}

export default AccountsPage;
