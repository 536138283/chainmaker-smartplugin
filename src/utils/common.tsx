/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useImperativeHandle, useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Copy, Dropdown, Form, Input, List, message, Modal, Select } from 'tea-component';
import chainStorageUtils from './storage';
import { Controller, useForm } from 'react-hook-form';
import md5 from 'md5';
import { useChainStore } from '../popup/popup';
import { Status } from 'tea-component/es';
import GlossaryGuide from './glossary-guide';

type Page = {
  children: React.ReactNode;
  isLoggedIn: boolean;
  className?: string;
};

/**
 * @description 显示链选择器
 */
export function ChainPage({ ...props }: Page) {
  const chains = useChainStore(state => state.chains);

  const setSelectedChain = useChainStore(state => state.setSelectedChain);
  const selectedChain = useChainStore(state => state.selectedChain);

  const options = useMemo(() => {
    return chains.map(item => ({
      value: item.chainId,
      text: item.chainName,
    }));
  }, [chains]);
  const [disableProxy, setDisableProxy] = useState(false)
  const navigate = useNavigate();
   
  const menus = useMemo<{ id: string; title: string; icon: string }[]>(() => {
    return [{
      id: 'chains',
      title: '区块链管理',
      icon: 'icon-menu-chain.png',
    },
      {
        id: 'accounts',
        title: '链账户管理',
        icon: 'icon-menu-account.png',
      },
      {
        id: 'tx-logs',
        title: '上链记录',
        icon: 'icon-menu-log.png',
      },
      {
        id: 'help',
        title: '帮助文档',
        icon: 'icon-menu-help.png',
      },
      {
        id: 'setting',
        title: '系统设置',
        icon: 'icon-menu-setting.png',
      },
      {
        id: 'about-us',
        title: '关于我们',
        icon: 'icon-menu-about.png',
      },
      {
        id: 'disableProxy',
        title: disableProxy?'开启代理':'禁用代理',
        icon: 'icon-menu-about.png',
      },
      {
        id: 'subContract',
        title: '订阅合约',
        icon: 'icon-menu-about.png',
      },
    ];
  }, [disableProxy]);

  useEffect(() => {
    chainStorageUtils.getData("disableProxy").then((disableProxy) => {
      console.log(disableProxy);
      setDisableProxy(disableProxy)
    })
  },[])
  const onMenuClick = useCallback((e, close) => {
    const id = e.target.dataset.id;
    if (id === 'disableProxy') {
      chainStorageUtils.getData("disableProxy").then((disableProxy) => {
        chainStorageUtils.setData("disableProxy",!disableProxy,99999)
        setDisableProxy(!disableProxy)
      })
    } else if (id === 'subContract') {
      navigate('/subscribe-contract/new');
    } else if (id === 'reset') {

    } else if (id === 'help') {
      window.open('https://docs.chainmaker.org.cn', '_blank');
    } else {
      navigate(`/${id}`);
    }
    close();
  }, []);

  const goSignature = useCallback(() => {
    navigate('/signature');
  }, []);

  const handleChainChange = useCallback((chainId: string) => {
    const chain = chains.find(item => item.chainId === chainId);
    chainStorageUtils.setSelectedChain(chain);
    setSelectedChain(chain);
    goSignature();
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
        <img src={'/img/icon48.png'} alt={''} id={'logo'} onClick={goSignature}/>
      </div>
      <div>
        {
          options.length === 0 ? <span className={'title'}>
              SmartPlugin
            </span> :
            <Select
              appearance="button"
              options={options}
              placeholder="请选择区块链网络"
              className={'chain-selector'}
              onChange={handleChainChange}
              value={selectedChain?.chainId}
              overlayClassName={'chain-selector-overlay-box'}
            />}
      </div>
      <div>
        <Dropdown button={<img src={'/img/icon-menu.png'} className={'menu-icon'}/>} appearance="pure"
                  clickClose={false}>
          {close => (
            <List type="option" className={'menu-list'}>
              {
                menus.map(m => (
                  <List.Item data-id={m.id} onClick={(e) => onMenuClick(e, close)} key={m.title}>
                    <img src={`/img/${m.icon}`} className={'tea-mr-2n'}/>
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

/**
 * @description 确认弹窗
 */
function ConfirmModalComponent({ title, children, ...props }: {
  title: string;
  children: React.ReactNode;
  confirmBtnText?: string;
}, ref) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState<boolean>();
  const [conf, setConf] = useState<{
    close?: () => void;
    confirm?: () => Promise<any>;
  }>({});
  useImperativeHandle(ref, () => ({
    show: (p: {
      close?: () => void;
      confirm?: () => Promise<any>;
    }) => {
      setConf(p);
      setVisible(true);
    },
  }));

  const onConfirm = useCallback(() => {
    setLoading(true);
    if (conf.confirm) {
      const confirmPromise = conf.confirm();
      // @ts-ignore
      confirmPromise.then((res) => {
        setVisible(false);
      }).finally(() => {
        setLoading(false);
      });
    } else {
      setLoading(false);
      setVisible(false);
    }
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
      <Button type="primary" onClick={onConfirm} loading={loading}>
        {
          props.confirmBtnText || '确定'
        }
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
    reset,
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
          const realPass = await chainStorageUtils.getLogin();
          const inputPass = md5(getValues()['password']);
          if (inputPass !== realPass) {
            message.error({
              content: '密码错误',
            });
            throw 'password error';
          }
          return p.confirm();
        },
        close: () => {
          reset({
            password: null,
          });
        },
      });
    },
  }));
  return <ConfirmModal ref={signatureConfirmRef} title={'确认上链'}>
    <Form layout={'vertical'} className={'mt-2n signature-confirm-form'}>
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
                    <Form.Item label={<GlossaryGuide title={'交易密码'}/>} message={fieldState.error?.message}>
                      <Input type={'password'} size={'full'} {...field}/>
                    </Form.Item>
                  }/>
    </Form>
  </ConfirmModal>;
};
export const SignatureConfirmModal = React.forwardRef(SignatureConfirmModalContainer);

export function DetailPage({ ...props }: {
  children: React.ReactNode;
  title: string;
  backUrl: string;
  className?: string;
}) {
  const navigate = useNavigate();

  const handleBack = useCallback(() => {
    navigate(props.backUrl);
  }, []);

  return <div className={`chain-content ${props.className ?? ''}`}>
    <h3 className={'flex'}>
      <div className={'flex-item-1'}>
        {props.title}
      </div>
      <img src={'/img/icon-back.png'} className={'back-icon'} onClick={handleBack}/>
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
  return <div className={'tea-mt-3n text-blue product-guide'}>
    <a href={CHAIN_MAKER.userGuideURL} target={'_blank'}>产品使用说明</a>
  </div>;
}

export function ListContainer<T>(props: { items: T[]; notFound: string; children: React.ReactNode }) {
  if (props.items.length === 0)
    return <Status
      icon={'blank'}
      size={'l'}
      title={props.notFound}
    />;
  return <>
    {
      props.children
    }
  </>;

}

export function ReadonlyFormItem({ label, text, theme, copyable = true }: {
  /**
   * @description 账户/交易页面需要是透明背景色
   */
  theme?: 'transparent' | 'gray';
  text: string;
  copyable?: boolean;
  label?: React.ReactNode;
}) {
  if (!text) {
    return null;
  }
  return <Form.Item label={label} className={theme === 'transparent' ? 'bg-transparent' : ''}>
    <Form.Text>
          <span className={'tea-mr-1n'}>
          {
            text
          }
          </span>
      {copyable && text && <Copy text={text}/>}
    </Form.Text></Form.Item>;
}
