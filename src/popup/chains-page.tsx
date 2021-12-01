import React, { useCallback } from 'react';
import { Button } from 'tea-component';
import { useNavigate } from 'react-router-dom';

function ChainsPage() {
  const navigate = useNavigate();
  const gotoClick = useCallback(() => {
    navigate('chains/new');
  }, []);
  return <div>
    <Button onClick={gotoClick}>添加区块链网络</Button>
  </div>;
}

export default ChainsPage;
