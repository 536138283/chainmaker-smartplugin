import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from 'tea-component';

type Page = ({
  showBack: false;
} | {
  showBack: true;
  backUrl: string;
}) & {
  title: React.ReactNode;
  children: React.ReactNode;
};

export function Page(props: Page) {
  const navigate = useNavigate();

  const onClick = useCallback(() => {
    props.showBack && navigate(props.backUrl);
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
