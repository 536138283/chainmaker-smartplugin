import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from 'tea-component';

export function Page(props: { showBack: boolean; backUrl: string; title: React.ReactNode; children: React.ReactNode }) {
  const navigate = useNavigate();

  const onClick = useCallback(() => {
    navigate(props.backUrl);
  }, []);

  return <div>
    <div>
      {
        props.showBack && <Icon type="btnback" onClick={onClick} className={'cursor'}/>
      }
      {
        props.title
      }
    </div>
    <main>
      {
        props.children
      }
    </main>
  </div>;
}
