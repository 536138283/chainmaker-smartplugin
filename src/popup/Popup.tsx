import React, { useEffect } from 'react';
import './Popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';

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
  useEffect(() => {
  }, []);

  return <Routes>
    <Route index element={<LoginPage/>}/>
    <Route path={'chains'}>
      <Route index element={<ChainsPage/>}/>
      <Route path={'new'} element={<ChainNewPage/>}/>
      <Route path={':id'} element={<ChainDetailPage />}/>
    </Route>
  </Routes>;
}
