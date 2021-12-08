import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Chain } from '../utils/interface';
import storageUtils from '../utils/storage';
import { Page } from '../utils/common';

function ChainDetailPage() {
  const location = useLocation();
  const chain: Chain = location.state;
  useEffect(() => {
    storageUtils.getUploadFile(chain.nodeTrustRootCrtFile).then(res => {
      console.log(res);
    });
  }, []);
  return <Page showBack={true} backUrl={'/chains'} title={'详情'}>
    {
      chain.chainName
    }
  </Page>;
}

export default ChainDetailPage;


