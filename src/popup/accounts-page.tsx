import { useNavigate } from 'react-router-dom';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Account, Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Button, Icon, List } from 'tea-component';
import { ChainSelector, ConfirmModal, Page } from '../utils/common';

function AccountsPage() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [chainSelected, setChainSelected] = useState<Chain>(null);

  const gotoClick = useCallback(() => {
    navigate(`/accounts/new`, {
      state: chainSelected,
    });
  }, [chainSelected]);
  const deleteConfirmRef = useRef<typeof ConfirmModal>();

  useEffect(() => {
    if (!chainSelected) {
      return;
    }
    storageUtils.getChainAccounts(chainSelected.chainId).then(res => {
      setAccounts(res);
    });
  }, [chainSelected]);

  const handleDeleteChain = useCallback((index: number) => {

    // @ts-ignore
    deleteConfirmRef.current.show({
      confirm: () => storageUtils.deleteChainAccount(chainSelected.chainId, index).then(res => {
        setAccounts(res);
      }),
    });
  }, [chainSelected]);


  return <Page showBack={true} title={'账户管理'} backUrl={'/signature'}>
    <ChainSelector onChange={setChainSelected}/>
    <List className={'chains mt-4n'}>
      {
        accounts.map((item, index) => {
          return <List.Item key={item.userSignCrtFile} className={'chains-item'}>
            <div>
              <span
                className={`${chainSelected.accountMode === 'PermissionedWithCert' ? 'avatar-certificate' : 'avatar-public-key'} tea-mr-1n`}>
                {chainSelected.accountMode === 'PermissionedWithCert' ? 'C' : 'P'}
              </span>
              {item.name}
            </div>
            <Icon type="delete" onClick={() => handleDeleteChain(index)} title={'删除'}/>
          </List.Item>;
        })
      }
    </List>
    <footer>
      <Button onClick={gotoClick} type={'primary'} className={'btn-lg'}
              disabled={chainSelected === null}>添加链账户</Button>
    </footer>
    <ConfirmModal title={'删除确认'}
                  description={'删除链账号后，将无法使用该账号进行交易签名，请确认是否删除该账号。'}
                  ref={deleteConfirmRef}
    />
  </Page>;
}

export default AccountsPage;
