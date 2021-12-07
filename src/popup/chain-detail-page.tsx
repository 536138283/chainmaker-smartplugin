import React, { useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Chain } from '../utils/interface';
import storageUtils from '../utils/storage';

function ChainDetailPage() {
  const location = useLocation();
  const chain: Chain = location.state;
  const navigate = useNavigate();
  const gotoClick = useCallback(() => {
    navigate('/chains');
  }, []);

  useEffect(() => {
    storageUtils.getUploadFile(chain.nodeTrustRootCrtFile).then(res => {
      console.log(res);
    });
  }, []);
  return <div>
    {
      chain.chainName
    }
  </div>;
}

export default ChainDetailPage;
