/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useEffect, useState } from 'react';
import './popup.less';
import ChainsPage from './chains-page';
import { MemoryRouter as Router, Route, Routes, useNavigate } from 'react-router-dom';
import LoginPage from './login-page';
import ChainNewPage from './chain-new-page';
import ChainDetailPage from './chain-detail-page';
import chainStorageUtils from '../utils/storage';
import AccountsPage from './accounts-page';
import AccountNewPage from './account-new-page';
import SignaturePage from './signature-page';
import TxLogsPage from './tx-logs-page';
import SettingPage from './setting-page';
import LoginLockPage from './lock-page';
import HomePage from './home-page';
import { Account, Chain } from '../utils/interface';
import { ChainPage } from '../utils/common';
import create from 'zustand';
import AboutPage from './about-page';
import SubscribeContractPage from './subscribe-contract-page';
import { ContractDetailPage } from './subscribe-detail/contract-detail';
import { TransactionDetailPage } from './subscribe-detail/transaction-detail';
import '../iconsvg/index';

/**
 * @description
 */
chrome.runtime.connect({ name: 'popup' });

const initState: {
  chains: Chain[];
  selectedChain: Chain;
  currentAccount: Account;
  initialized: boolean;
} = {
  chains: [],
  selectedChain: null,
  currentAccount: null,
  /**
   *@description 初始化完成标记位，用户从登录页进入添加网络页面，完成首次网络添加后，标记位恢复为true
   */
  initialized: true,
};

/**
 * 全局状态上下文
 */
export const useChainStore = create<{
  chains: Chain[];
  selectedChain: Chain;
  currentAccount: Account;
  initialized: boolean;
  setChains: (chains: Chain[]) => void;
  setSelectedChain: (chains: Chain) => void;
  setCurrentAccount:(account:Account)=>void;
  reset: () => void;
  setInitialized: (b: Boolean) => void
}>((set: any) => ({
    ...initState,
    setChains: (chains) => set(state => ({
      ...state,
      chains,
    })),
    setSelectedChain: (chain) => set(state => ({
      ...state,
      selectedChain: chain,
    })),
    setCurrentAccount:(account) => set(state=>({
      ...state,
      currentAccount:account,
    })),
    reset: () => set(() => initState),
    setInitialized: (b: boolean) => set(state => ({
      ...state,
      initialized: b,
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
  const setCurrentAccount = useChainStore(state => state.setCurrentAccount);


  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  useEffect(() => {
    const checkFn = async () => {
      const [loginRes, loginLifeRes, tempOperationRes] = await Promise.all([
        chainStorageUtils.getLogin(),
        chainStorageUtils.getLoginLife(),
        chainStorageUtils.getTempOperation(),
      ]);
      if (!loginRes) {
        return navigate('/login');
      } else {
        const account = await chainStorageUtils.getCurrentAccount();
        setCurrentAccount(account);
        if (!loginLifeRes) {
          chainStorageUtils.setLoginLock();
          return navigate('/login-lock', {
            state: tempOperationRes,
          });
        }
        setIsLoggedIn(true);
        if(tempOperationRes){
          return navigate('/signature', {
            state: tempOperationRes,
          });
        }else{
          return navigate('/');
        }
      }
    };
    Promise.all([chainStorageUtils.getChains(), chainStorageUtils.getSelectedChain()]).then(([chains, selectedChain]) => {
      setSelectedChain(selectedChain as Chain);
      setChains(chains as Chain[]);
    }).then(checkFn);

  }, []);

  return <div className={'content'}>
    <AppContext.Provider value={{
      isLoggedIn,
    }}>
      <ChainPage isLoggedIn={isLoggedIn}>
        <Routes>
          <Route path={'/'} element={<HomePage/>}/>
          <Route index element={<HomePage/>}/>
          <Route path={'login'} element={<LoginPage onLogged={() => setIsLoggedIn(true)}/>}/>
          <Route path={'login-lock'} element={<LoginLockPage onClocked={() => setIsLoggedIn(true)} onReset={() => setIsLoggedIn(false)}/>}/>
          {/* <Route index element={<SignaturePage/>}/> */}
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
       
          <Route path={'subscribe-contract'}>
            <Route path={'new'} element={<SubscribeContractPage/>}/>
            <Route path={'contract-detail'} element={<ContractDetailPage/>}/>
            <Route path={'transaction-detail'} element={<TransactionDetailPage/>}/>
          </Route>
          
        </Routes>
      </ChainPage>
    </AppContext.Provider>
  </div>;
}
