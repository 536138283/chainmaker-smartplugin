import React, { useCallback, useEffect, useState } from 'react';
import './Popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';
import { Dropdown, Icon, List } from 'tea-component';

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

  useEffect(() => {
    storageUtils.getLogin().then(res => {
      res && navigate('/chains');
    });
  }, []);

  useEffect(() => {
    chrome.runtime.sendMessage({ popupMounted: true });
    storageUtils.getLogin().then(res => {
      setToken(res);
    });
  }, []);

  const onClick = useCallback((e) => {
    const id = e.target.dataset.id;
    if (id === 'logout') {
      storageUtils.logoutLogin().then(res => {
        setToken(null);
        navigate('/');
      });
    } else {
      navigate(`/${id}`);
    }
  }, []);
  return <>
    <header>
      ChainMaker SmartPlug {
      token && <Dropdown button={<Icon type="more" className={'menu-icon'}/>} appearance="pure" clickClose={false}>
        {close => (
          <List type="option">
            <List.Item data-id="chains" onClick={onClick}>
              区块链管理
            </List.Item>
            <List.Item data-id="account" onClick={onClick}>
              链账户管理
            </List.Item>
            <List.Item data-id="account" onClick={onClick}>
              签名记录
            </List.Item>
            <List.Item data-id={'logout'} onClick={onClick}>
              退出
            </List.Item>
          </List>
        )}
      </Dropdown>
    }
    </header>
    <div className={'content'}>
      <Routes>
        <Route index element={<LoginPage/>}/>
        <Route path={'chains'}>
          <Route index element={<ChainsPage/>}/>
          <Route path={'new'} element={<ChainNewPage/>}/>
          <Route path={':id'} element={<ChainDetailPage/>}/>
        </Route>
      </Routes>
    </div>
  </>;
}
