import { useNavigate } from 'react-router-dom';
import React, { useCallback, useEffect, useState } from 'react';
import { Account, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Button, List } from 'tea-component';
import { Page } from '../utils/common';

function AccountsPage() {
  const navigate = useNavigate();
  const gotoClick = useCallback(() => {
    navigate('/accounts/new');
  }, []);

  const [accounts, setAccounts] = useState<Account[]>([]);

  const [chains, setChains] = useState<Chain[]>([]);
  const [chainSelected, setChainSelected] = useState<Chain>();

  useEffect(() => {
    storageUtils.getChains().then(res => {
      setChains(res);
    });
  }, []);

  useEffect(() => {
    chains.length && setChainSelected(chains[0]);
  }, [chains]);

  useEffect(() => {
    if (!chainSelected) {
      return;
    }
    storageUtils.getChainAccounts(chainSelected.chainId).then(res => {
      setAccounts(res);
    });
  }, [chainSelected]);

  const handleDeleteChain = useCallback((index: number) => {
    storageUtils.deleteChainAccount(chainSelected.chainId, index).then(res => {
      setAccounts(res);
    });
  }, []);

  return <Page showBack={false} title={'账户管理'}>
    <List>
      {
        accounts.map((item, index) => {
          return <List.Item key={item.userKeyFile}>
            <div>
              {item.userKeyFile}
            </div>
            <Button type={'link'} onClick={() => handleDeleteChain(index)}>
              删除
            </Button>
          </List.Item>;
        })
      }
    </List>
    <Button onClick={gotoClick}>添加链账户</Button>
  </Page>;
}

export default AccountsPage;
