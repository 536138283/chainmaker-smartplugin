import React, { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Chain } from '../utils/interface';

function ChainDetailPage() {
  const location = useLocation();
  const chain: Chain = location.state;
  const navigate = useNavigate();
  const gotoClick = useCallback(() => {
    navigate('/chains');
  }, []);

  return <div>
    {
      chain.chainName
    }
  </div>;
}

export default ChainDetailPage;
