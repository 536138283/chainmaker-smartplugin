import React, { useEffect, useState } from 'react';
import './popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import storageUtils from '../utils/storage';
import AccountsPage from './accounts-page';
import AccountNewPage from './account-new-page';
import SignaturePage from './signature-page';
import TxLogsPage from './tx-logs-page';
import SettingPage from './setting-page';
import LoginLockPage from './lock-page';
import { Chain } from '../utils/interface';
import { Page } from '../utils/common';

/**
 * @description
 */
chrome.runtime.connect({ name: 'popup' });

/**
 * @description 全局上下文
 */
export const AppContext = React.createContext<{
  selectedChain: Chain;
}>({ selectedChain: null });

export default function Popup() {
  return <Router>
    <CustomRoutes/>
  </Router>;
}

function CustomRoutes() {
  const navigate = useNavigate();
  const [selectedChain, setSelectedChain] = useState<Chain>();
  const [loginIn, setLoginIn] = useState<boolean>();
  useEffect(() => {
    const checkFn = async () => {
      const [loginRes, tempOperationRes, loginLifeRes] = await Promise.all([
        storageUtils.getLogin(),
        storageUtils.getTempOperation(),
        storageUtils.getLoginLife(),
      ]);
      if (loginRes) {
        if (!loginLifeRes) {
          storageUtils.setLoginLock();
          return navigate('/login-lock', {
            state: tempOperationRes,
          });
        } else if (tempOperationRes) {
          setLoginIn(true);
          return navigate('/signature', {
            state: tempOperationRes,
          });
        }
        setLoginIn(true);
        return navigate('/chains');
      }
    };
    checkFn();
  }, []);

  if (!loginIn) {
    return <div className={'content'}><Routes>
      <Route index element={<LoginPage setIsLoggedIn={setLoginIn}/>}/>
      <Route path={'login-lock'} element={<LoginLockPage/>}/></Routes></div>;
  }

  return <div className={'content'}>
    <AppContext.Provider value={{
      selectedChain,
    }}>
      <Page setSelectedChain={setSelectedChain}>
        <Routes>
          <Route index element={<SignaturePage/>}/>
          <Route path={'signature'} element={<SignaturePage/>}/>
          <Route path={'tx-logs'} element={<TxLogsPage/>}/>
          <Route path={'chains'}>
            <Route index element={<ChainsPage/>}/>
            <Route path={'new'} element={<ChainNewPage/>}/>
            <Route path={':id'} element={<ChainDetailPage/>}/>
          </Route>
          <Route path={'accounts'}>
            <Route index element={<AccountsPage/>}/>
            <Route path={'new'} element={<AccountNewPage/>}/>
          </Route>
          <Route path={'setting'} element={<SettingPage/>}/>
        </Routes>
      </Page>
    </AppContext.Provider>
  </div>;
}
