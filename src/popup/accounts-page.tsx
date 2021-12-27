import { useNavigate } from 'react-router-dom';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Account, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Button, List, Select } from 'tea-component';
import { Page } from '../utils/common';

function AccountsPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);

  const [chains, setChains] = useState<Chain[]>([]);

  const [chainSelected, setChainSelected] = useState<Chain>();
  const gotoClick = useCallback(() => {
    navigate(`/accounts/new`, {
      state: chainSelected.chainId,
    });
  }, [chainSelected]);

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
  }, [chainSelected]);

  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);

  return <Page showBack={true} title={'账户管理'} backUrl={'/signature'}>
    <Select
      appearance="button"
      options={options}
      value={chainSelected?.chainId}
      onChange={value => setChainSelected(chains.find(item => item.chainId === value))}
      placeholder="请选择区块链网络"
    />
    <List>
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
