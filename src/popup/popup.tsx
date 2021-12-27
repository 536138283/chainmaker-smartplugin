import React, { useEffect } from 'react';
import './popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';
import AccountsPage from './accounts-page';
import AccountNewPage from './account-new-page';
import ContractNewPage from './contract-new-page';
import SignaturePage from './signature-page';
import SignatureLogsPage from './signature-logs-page';

export default function Popup() {
  return <div className="popupContainer">
    <Router>
      <CustomRoutes/>
    </Router>
  </div>;
}

function CustomRoutes() {
  const navigate = useNavigate();

  useEffect(() => {
    storageUtils.getLogin().then(res => {
      res && navigate('/chains');
    });
  }, []);

  useEffect(() => {
    chrome.runtime.sendMessage({ popupMounted: true });
  }, []);


  return <>
    <div className={'content'}>
      <Routes>
        <Route index element={<LoginPage/>}/>
        <Route path={'signature'} element={<SignaturePage/>}/>
        <Route path={'signature-logs'} element={<SignatureLogsPage/>}/>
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
