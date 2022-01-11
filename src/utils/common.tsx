import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dropdown, Icon, List, Modal, Select } from 'tea-component';
import storageUtils from './storage';
import { Chain } from './interface';

type Page = ({
  showBack: false;
} | {
  showBack: true;
  backUrl: string;
}) & {
  title?: React.ReactNode;
  children: React.ReactNode;
  /**
   * @description 底部边框
   */
  bordered?: boolean;
  className?: string;
};

export function Page({ bordered = true, ...props }: Page) {
  const navigate = useNavigate();
  const deleteConfirmRef = useRef<typeof ConfirmModal>();

  const menus = useMemo<{ id: string; title: string }[]>(() => {
    return [{
      id: 'chains',
      title: '区块链管理',
    },
      {
        id: 'accounts',
        title: '链账户管理',
      },
      {
        id: 'tx-logs',
        title: '签名记录',
      },
      {
        id: 'setting',
        title: '设置',
      },
      {
        id: 'reset',
        title: '还原设置',
      },
    ];
  }, []);
  const onMenuClick = useCallback((e, close) => {
    const id = e.target.dataset.id;
    if (id === 'reset') {
      // @ts-ignore
      deleteConfirmRef.current.show({
        confirm: () => {
          storageUtils.clearData().then(() => {
            navigate('/');
          });
        },
      });
    } else {
      navigate(`/${id}`);
    }
    close();
  }, []);

  const onClick = useCallback(() => {
    props.showBack && navigate(props.backUrl);
  }, []);

  return <>
    <div className={`toolbar ${bordered ? '' : 'no-border'}`}>
      <div>
        {
          props.showBack && <Icon type="btnback" onClick={onClick} className={'arrow-icon'}/>
        }
      </div>
      <div>
        {
          props.title
        }
      </div>
      <div>
        <Dropdown button={<Icon type="more" className={'menu-icon'}/>} appearance="pure" clickClose={false}>
          {close => (
            <List type="option" className={'menu-list'}>
              {
                menus.map(m => (
                  <List.Item data-id={m.id} onClick={(e) => onMenuClick(e, close)} key={m.title}>
                    {m.title}
                  </List.Item>
                ))
              }
            </List>
          )}
        </Dropdown>

      </div>
    </div>
    <main className={props.className}>
      {
        props.children
      }
    </main>
    <ConfirmModal title={'还原设置'} description={'确定还原吗'} ref={deleteConfirmRef}/>
  </>;
}

function ConfirmModalComponent({ title, description }: {
  title: string;
  description: string;
}, ref) {
  const [visible, setVisible] = useState(false);
  const [conf, setConf] = useState<{
    close?: () => void;
    confirm?: () => void;
  }>({});
  useImperativeHandle(ref, () => ({
    show: (p: {
      close?: () => void;
      confirm?: () => void;
    }) => {
      setConf(p);
      setVisible(true);
    },
  }));

  const onConfirm = useCallback(() => {
    conf.confirm?.();
    setVisible(false);
  }, [conf]);

  const onCancel = useCallback(() => {
    conf.close?.();
    setVisible(false);
  }, [conf]);

  return <Modal visible={visible} caption={title} onClose={onCancel} disableCloseIcon>
    <Modal.Body>{description} </Modal.Body>
    <Modal.Footer>
      <Button type="primary" onClick={onConfirm}>
        确定
      </Button>
      <Button type="weak" onClick={onCancel}>
        我再想想
      </Button>
    </Modal.Footer>
  </Modal>;
}

export const ConfirmModal = React.forwardRef(ConfirmModalComponent);

export function ChainSelector({ onChange }: {
  onChange: (chain: Chain) => void;
}) {
  const [chains, setChains] = useState<Chain[]>([]);
  const [chainSelected, setChainSelected] = useState<Chain>();
  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);

  useEffect(() => {
    storageUtils.getChains().then(res => {
      setChains(res);
    });
  }, []);

  useEffect(() => {
    if (chains.length) {
      setChainSelected(chains[0]);
      onChange(chains[0]);
    }
  }, [chains]);

  return <Select
    appearance="button"
    options={options}
    value={chainSelected?.chainId}
    onChange={value => {
      const chain = chains.find(item => item.chainId === value);
      setChainSelected(chain);
      onChange(chain);
    }}
    placeholder="请选择区块链网络"
  />;

}
