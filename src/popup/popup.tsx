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
import SignaturePage from './signature-page';
import TxLogsPage from './tx-logs-page';
import { CreateUserContractRequest, ExtensionResponse, InvokeUserContractRequest } from '../event-page';
import SettingPage from './setting-page';
import LoginLockPage from './lock-page';

chrome.runtime.connect({ name: 'popup' });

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
    const checkFn = async () => {
      const [loginRes, tempOperationRes, loginLifeRes] = await Promise.all([
        storageUtils.getLogin(),
        storageUtils.getTempOperation(),
        storageUtils.getLoginLife(),
      ]);
      if (loginRes) {
        if (!loginLifeRes) {
          return navigate('/login-lock', {
            state: (tempOperationRes as unknown as (CreateUserContractRequest | InvokeUserContractRequest) & Pick<ExtensionResponse, 'eventId'>),
          });
        }
        if (tempOperationRes) {
          return navigate('/signature', {
            state: (tempOperationRes as unknown as (CreateUserContractRequest | InvokeUserContractRequest) & Pick<ExtensionResponse, 'eventId'>),
          });
        }
        return navigate('/chains');
      }
    };
    checkFn();
  }, []);
  return <>
    <div className={'content'}>
      <Routes>
        <Route index element={<LoginPage/>}/>
        <Route path={'login-lock'} element={<LoginLockPage/>}/>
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
    </div>
  </>;
}
