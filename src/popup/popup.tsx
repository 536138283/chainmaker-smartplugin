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
import { ChainPage } from '../utils/common';
import create from 'zustand';
import AboutPage from './about-page';

/**
 * @description
 */
chrome.runtime.connect({ name: 'popup' });

/**
 * 全局状态上下文
 */
export const useChainStore = create<{
  chains: Chain[];
  selectedChain: Chain;
  setChains: (chains: Chain[]) => void,
  setSelectedChain: (chains: Chain) => void,
}>((set: any) => ({
    chains: [],
    selectedChain: null,
    setChains: (chains) => set(state => ({
      ...state,
      chains,
    })),
    setSelectedChain: (chain) => set(state => ({
      ...state,
      selectedChain: chain,
    })),
  }),
);
/**
 * @description 全局上下文
 */
export const AppContext = React.createContext<{
  isLoggedIn: boolean;
}>({ isLoggedIn: false });

export default function Popup() {
  return <Router>
    <CustomRoutes/>
  </Router>;
}

function CustomRoutes() {
  const navigate = useNavigate();

  const setSelectedChain = useChainStore(state => state.setSelectedChain);
  const setChains = useChainStore(state => state.setChains);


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

    Promise.all([storageUtils.getChains(), storageUtils.getSelectedChain()]).then(([chains, selectedChain]) => {
      setSelectedChain(selectedChain);
      setChains(chains);
    });

  }, []);

  return <div className={'content'}>
    <AppContext.Provider value={{
      isLoggedIn,
    }}>
      <ChainPage isLoggedIn={isLoggedIn}>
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
          <Route path={'about-us'} element={<AboutPage/>}/>
        </Routes>
      </ChainPage>
    </AppContext.Provider>
  </div>;
}
