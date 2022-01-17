import React, { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dropdown, Form, Icon, Input, List, message, Modal, Select } from 'tea-component';
import storageUtils from './storage';
import { Chain } from './interface';
import { Controller, useForm } from 'react-hook-form';
import md5 from 'md5';
import { useChains } from './hooks';

type Page = {
  children: React.ReactNode;
  setSelectedChain: (value: Chain) => void;
  isLoggedIn: boolean;
  className?: string;
};

export function Page({ ...props }: Page) {
  const chains = useChains();
  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);

  const [selectedChainId, setSelectedChainId] = useState<Chain['chainId']>();
  const navigate = useNavigate();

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
        title: '系统设置',
      },
    ];
  }, []);
  const onMenuClick = useCallback((e, close) => {
    const id = e.target.dataset.id;
    if (id === 'reset') {

    } else {
      navigate(`/${id}`);
    }
    close();
  }, []);

  const handleChainChange = useCallback((chainId: string) => {
    setSelectedChainId(chainId);
    storageUtils.setSelectedChain(chains.find(item => item.chainId === chainId));
    props.setSelectedChain(chains.find(item => item.chainId === chainId));
    navigate('/signature');
  }, [chains]);

  useEffect(() => {
    storageUtils.getSelectedChain().then(res => {
      setSelectedChainId(res);
    });
  }, [chains]);
  if (!props.isLoggedIn) {
    return <>
      {
        props.children
      }</>;
  }
  return <>
    <div className={`toolbar no-border`}>
      <div>
        <img src={'/icon48.png'} alt={''}/>
      </div>
      <div>
        <Select
          appearance="button"
          options={options}
          placeholder="请选择区块链网络"
          className={'chain-selector'}
          onChange={handleChainChange}
          value={selectedChainId}
        />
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
  </>;
}

function ConfirmModalComponent({ title, children }: {
  title: string;
  children: React.ReactNode;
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
    <Modal.Body>{children} </Modal.Body>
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

/**
 * 签名确认组件，用户输入密码正确后可以继续执行
 */
export const SignatureConfirmModalContainer = ({}, ref) => {
  const signatureConfirmRef = useRef();

  const {
    control,
    getValues,
  } = useForm({
    mode: 'onBlur',
  });

  useImperativeHandle(ref, () => ({
    show: (p: {
      close?: () => void;
      confirm?: () => void;
    }) => {
      // @ts-ignore
      signatureConfirmRef.current.show({
        confirm: async () => {
          let realPass = await storageUtils.getLogin();
          if (md5(getValues()['password']) !== realPass) {
            message.error({
              content: '密码错误',
            });
            return;
          }
          p.confirm();
        },
      });
    },
  }));
  return <ConfirmModal ref={signatureConfirmRef} title={'签名确认'}>
    <Form layout={'vertical'} className={'tea-mt-5n'}>
      <Controller control={control}
                  rules={{
                    required: '请输入',
                    validate: (password: string) => {
                      if (!password || !password.length) {
                        return '请输入密码';
                      }
                    },
                  }}
                  name="password"
                  render={({ field, fieldState }) =>
                    <Form.Item label={'密码后继续执行'} message={fieldState.error?.message}>
                      <Input type={'password'}{...field}/>
                    </Form.Item>
                  }/>
    </Form>
  </ConfirmModal>;
};
export const SignatureConfirmModal = React.forwardRef(SignatureConfirmModalContainer);
