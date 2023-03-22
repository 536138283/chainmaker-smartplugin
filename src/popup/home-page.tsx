/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */
import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {message, Text} from 'tea-component';
import { ContractList } from "../components/contract-list";
import { ConfirmModal, ListContainer, ProductGuideLink } from '../utils/common';
import { Account } from "../utils/interface";
import chainStorageUtils from "../utils/storage";
import { useChainStore } from './popup';
import { AccountSelect } from "./account/account-select";
import HeaderIcon from "./account/heaederIcon";
import { useRef } from "react";
import { getNowSeconds, sendMessageToContentScript } from "../utils/tools";
import { responseAccountInfo } from "../utils/utils";

export default function HomePage() {

    const navigate = useNavigate();
    const location = useLocation();
    const [contracts, setContracts] = useState([]);
    const [connected,setConnected] = useState(false);
    const [accountSelectVisible,setAccountSelectVisible] = useState(false);
    const { selectedChain, currentAccount,setCurrentAccount,currentTab } = useChainStore();
    const switchConfirmRef = useRef<typeof ConfirmModal>();
    const openSelect = useCallback(()=>{
        if(currentAccount){
            setAccountSelectVisible(true);
        }
    },[currentAccount]);

    const selectAccount = useCallback(async (ac:Account)=>{
        const orgaccount = currentAccount;
        const account = await chainStorageUtils.setCurrentAccount(ac.address);
        setAccountSelectVisible(false);
        if(orgaccount.authHosts?.includes(currentTab?.host)&&!account.authHosts?.includes(currentTab?.host)){
            setCurrentAccount(account);
            // @ts-ignore
            switchConfirmRef.current.show({
                confirm: async () => {
                    const accounts = await chainStorageUtils.getCurrentChainAccounts();
                    const newAccount = accounts.find(item=>item.address === ac.address)
                    if(!newAccount.authHosts){
                        newAccount.authHosts = [];
                    }
                    newAccount.authHosts.push(currentTab?.host);
                    await chainStorageUtils.setCurrentChainAccount(accounts);
                    chainStorageUtils.setCurrentAccount(ac.address).then((res)=>{
                        setCurrentAccount(res);
                        const { chainName, chainId } = selectedChain;
                        sendMessageToContentScript({
                            operation: 'changeConnectedAccounts',
                            data: {
                                status: 'done',
                                timestamp: getNowSeconds(),
                                info: {
                                    connectedAccounts:responseAccountInfo([res], currentTab?.host),
                                    accounts: responseAccountInfo(accounts, currentTab?.host),
                                    chain: { chainName, chainId }
                                }
                            },
                        });
                    })
                }
            })
        }else{
            setCurrentAccount(account);
        }
    },[currentAccount]);
    const toSetting = useCallback(()=>{
        if(connected){
            navigate('/accounts/connect-setting')
        }
    },[connected])
    const toNewContract = useCallback(()=>{
        if(currentAccount){
         navigate('/subscribe-contract/new')
        }
    },[currentAccount])

    useEffect(()=>{
        if(currentTab?.host&&currentAccount?.authHosts?.includes(currentTab?.host)){
            setConnected(true);
            return;
        }
        setConnected(false);
    },[currentAccount])
    useEffect(()=>{
        const state = location.state as any;
        if(state?.alert){
            message.error({
                content: state.alert,
                duration: 5000,
            });
        }
    },[])
    return <>
        <div className="home-t">
            <div className={`home-status ${connected?'link':''}`} onClick={toSetting}>
                <div className="icon"></div>
                {connected?currentTab?.host:'未连接'}
            </div>
            <div className="home-user">
                {
                    currentAccount ? <>
                        <HeaderIcon color={currentAccount?.color} onClick={openSelect} classN='home-header' width={70} height={70}/>
                        <div className="home-account">{currentAccount.name}</div>
                        <div className="home-account-code"><Text copyable>{currentAccount.address}</Text></div>
                    </> :
                    <>
                        <HeaderIcon color="#BF760A&#F4EA2A" onClick={() => navigate('/accounts/new', { state: { 
                            chain: selectedChain,
                            initial: false
                        }})} classN='home-header' width={70} height={70}/>
                        <div className="home-account">暂无数据，请先<span onClick={() => navigate('/accounts/new', { state: { 
                                    chain: selectedChain,
                                    initial: false
                                } })}>添加链账户</span></div>
                    </>
                }

            </div>
        </div>
        <div className="contract-ls-b">
            <div className="contract-ls-t">
                <div>合约列表</div>
                <div className={`contract-ls-take ${currentAccount??'no-account'}`} onClick={toNewContract}>订阅</div>
            </div>
            <div className="contract-ls-">
                <ContractList />
            </div>
        </div>

        <footer>
            <ProductGuideLink />
        </footer>
        <AccountSelect onSelect={selectAccount} visible={accountSelectVisible} onClose={()=>setAccountSelectVisible(false)}/>
        <ConfirmModal title={'切换链账户授权'} confirmBtnText={'确定授权'}
            cancelBtnText="暂不授权"
            ref={switchConfirmRef}>
            {`您准备切换的链账户“${currentAccount?.name}”尚未授权给“${currentTab?.host}”，请确定是否要授权。如果不授权的话，将临时中断和该Dapp的连接。`}
        </ConfirmModal>
    </>
}