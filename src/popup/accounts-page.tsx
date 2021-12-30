import { useNavigate } from 'react-router-dom';
import React, { useCallback, useEffect, useState } from 'react';
import { Account, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Button, List } from 'tea-component';
import { ChainSelector, Page } from '../utils/common';

function AccountsPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [chainSelected, setChainSelected] = useState<Chain>();

  const gotoClick = useCallback(() => {
    navigate(`/accounts/new`, {
      state: chainSelected.chainId,
    });
  }, [chainSelected]);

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
  }, [chainSelected]);


  return <Page showBack={true} title={'账户管理'} backUrl={'/signature'}>
    <ChainSelector onChange={setChainSelected}/>
    <List className={'mt-4n'}>
      {
        accounts.map((item, index) => {
          return <List.Item key={item.userKeyFile}>
            <div>
              {item.name}
            </div>
            <Button type={'link'} onClick={() => handleDeleteChain(index)}>
              删除
            </Button>
          </List.Item>;
        })
      }
    </List>
    <Button onClick={gotoClick} type={'primary'} className={'btn-lg'}>添加链账户</Button>
  </Page>;
}

export default AccountsPage;
