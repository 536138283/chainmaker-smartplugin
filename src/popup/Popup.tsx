import React, { useEffect } from 'react';
import './Popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';

export default function Popup() {

  useEffect(() => {
    chrome.runtime.sendMessage({ popupMounted: true });
  }, []);

  return <div className="popupContainer">
    <header>
      ChainMaker SmartPlug
    </header>
    <div className={'content'}>
      <Router>
        <CustomRoutes/>
      </Router>
    </div>
  </div>;
}

function CustomRoutes() {
  const navigate = useNavigate();

  useEffect(() => {
    storageUtils.getLogin().then(res => {
      res && navigate('/chains');
    });
  }, []);
  return <Routes>
    <Route index element={<LoginPage/>}/>
    <Route path={'chains'}>
      <Route index element={<ChainsPage/>}/>
      <Route path={'new'} element={<ChainNewPage/>}/>
      <Route path={':id'} element={<ChainDetailPage/>}/>
    </Route>
  </Routes>;
}
