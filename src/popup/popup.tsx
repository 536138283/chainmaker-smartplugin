import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';
import { Dropdown, Icon, List } from 'tea-component';
import AccountsPage from './accounts-page';
import AccountNewPage from './account-new-page';
import ContractNewPage from './contract-new-page';

export default function Popup() {
  return <div className="popupContainer">
    <Router>
      <CustomRoutes/>
    </Router>
  </div>;
}

function CustomRoutes() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string>();

  const refreshLogin = useCallback(() => {
    storageUtils.getLogin().then(res => {
      setToken(res);
    });
  }, []);

  useEffect(() => {
    storageUtils.getLogin().then(res => {
      res && navigate('/chains');
    });
  }, []);

  useEffect(() => {
    chrome.runtime.sendMessage({ popupMounted: true });
    refreshLogin();
  }, []);

  const onClick = useCallback((e, close) => {
    const id = e.target.dataset.id;
    if (id === 'logout') {
      storageUtils.logoutLogin().then(res => {
        setToken(null);
        navigate('/');
      });
    } else {
      navigate(`/${id}`);
    }
    close();
  }, []);

  const menus = useMemo<{ id: string; title: string }[]>(() => {
    return [{
      id: 'chains',
      title: '区块链管理',
    },
      {
        id: 'accounts',
        title: '链账户管理',
      },
      {
        id: 'account',
        title: '签名记录',
      },
      {
        id: 'contract/new',
        title: '创建合约',
      },
      {
        id: 'logout',
        title: '退出',
      },
    ];
  }, []);
  return <>
    <header>
      ChainMaker SmartPlug {
      token && <Dropdown button={<Icon type="more" className={'menu-icon'}/>} appearance="pure" clickClose={false}>
        {close => (
          <List type="option">
            {
              menus.map(m => (
                <List.Item data-id={m.id} onClick={(e) => onClick(e, close)} key={m.title}>
                  {m.title}
                </List.Item>
              ))
            }
          </List>
        )}
      </Dropdown>
    }
    </header>
    <div className={'content'}>
      <Routes>
        <Route index element={<LoginPage onSuccess={refreshLogin}/>}/>
        <Route path={'chains'}>
          <Route index element={<ChainsPage/>}/>
          <Route path={'new'} element={<ChainNewPage/>}/>
          <Route path={':id'} element={<ChainDetailPage/>}/>
        </Route>
        <Route path={'accounts'}>
          <Route index element={<AccountsPage/>}/>
          <Route path={'new'} element={<AccountNewPage/>}/>
        </Route>
        <Route path={'contract/new'} element={<ContractNewPage/>}/>
      </Routes>
    </div>
  </>;
  ;
}
