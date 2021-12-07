import React, { useCallback, useEffect, useState } from 'react';
import './Popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';
import { Button } from 'tea-component';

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

  const logout = useCallback(() => {
    storageUtils.logoutLogin().then(res => {
      setToken(null);
      navigate('/');
    });
  }, []);
  return <>
    <header>
      ChainMaker SmartPlug {
      token && <Button onClick={logout}>退出</Button>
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
