import React, { useContext, useEffect, useState } from 'react';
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
import { ChainPage } from '../utils/common';

/**
 * @description
 */
chrome.runtime.connect({ name: 'popup' });

/**
 * @description 全局上下文
 */
export const AppContext = React.createContext<{
  selectedChain: Chain;
  isLoggedIn: boolean;
}>({ selectedChain: null, isLoggedIn: false });

export default function Popup() {
  return <Router>
    <CustomRoutes/>
  </Router>;
}

function CustomRoutes() {
  const navigate = useNavigate();
  const [selectedChain, setSelectedChain] = useState<Chain>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  useEffect(() => {
    const checkFn = async () => {
      const [loginRes, loginLifeRes, tempOperationRes] = await Promise.all([
        storageUtils.getLogin(),
        storageUtils.getLoginLife(),
        storageUtils.getTempOperation(),
      ]);
      if (!loginRes) {
        return navigate('/login');
      } else {
        if (!loginLifeRes) {
          storageUtils.setLoginLock();
          return navigate('/login-lock', {
            state: tempOperationRes,
          });
        } else if (tempOperationRes) {
          setIsLoggedIn(true);
          return navigate('/signature', {
            state: tempOperationRes,
          });
        }
        setIsLoggedIn(true);
        return navigate('/chains');
      }
    };
    checkFn();
  }, []);

  return <div className={'content'}>
    <AppContext.Provider value={{
      selectedChain,
      isLoggedIn,
    }}>
      <ChainPage onSelectedChain={setSelectedChain} isLoggedIn={isLoggedIn}>
        <Routes>
          <Route path={'login'} element={<LoginPage onLogged={() => setIsLoggedIn(true)}/>}/>
          <Route path={'login-lock'} element={<LoginLockPage onClocked={() => setIsLoggedIn(true)}/>}/>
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
          <Route path={'setting'} element={<SettingPage onReset={() => setIsLoggedIn(false)}/>}/>
        </Routes>
      </ChainPage>
    </AppContext.Provider>
  </div>;
}
