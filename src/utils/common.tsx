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
  onSelectedChain: (value: Chain) => void;
  isLoggedIn: boolean;
  className?: string;
};

/**
 * @description 显示链选择器
 */
export function ChainPage({ ...props }: Page) {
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
        id: 'help',
        title: '帮助文档',
      },
      {
        id: 'setting',
        title: '系统设置',
      },
      {
        id: 'about-us',
        title: '关于我们',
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
    const chain = chains.find(item => item.chainId === chainId);
    storageUtils.setSelectedChain(chain);
    props.onSelectedChain(chain);
    navigate('/signature');
  }, [chains]);

  useEffect(() => {
    storageUtils.getSelectedChain().then(res => {
      res && setSelectedChainId(res.chainId);
      res && props.onSelectedChain(res);
    });
  }, [chains]);

  if (!props.isLoggedIn) {
    return <>
      {
        props.children
      }
    </>;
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
      <Button type="weak" onClick={onCancel}>
        我再想想
      </Button>
      <Button type="primary" onClick={onConfirm}>
        确定
      </Button>
    </Modal.Footer>
  </Modal>;
}

export const ConfirmModal = React.forwardRef(ConfirmModalComponent);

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

export function DetailPage({ ...props }: { children: React.ReactNode; title: string }) {
  return <div className={'chain-content'}>
    <h3>
      {props.title}
    </h3>
    <div className={'inner-content'}>
      {
        props.children
      }
    </div>
  </div>;
}

/**
 * @description 产品使用说明，外链
 */
export function ProductGuideLink() {
  return <div className={'mt-4n text-blue'}>
    <a href={'#'}>产品使用说明</a>
  </div>;
}
