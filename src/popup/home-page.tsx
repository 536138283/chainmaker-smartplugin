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
import { ListContainer, ProductGuideLink } from '../utils/common';
import { Account } from "../utils/interface";
import chainStorageUtils from "../utils/storage";
import { useChainStore } from './popup';
import { AccountSelect } from "./account/account-select";
import HeaderIcon from "./account/heaederIcon";

export default function HomePage() {

    const navigate = useNavigate();
    const location = useLocation();
    const [contracts, setContracts] = useState([]);
    const [connected,setConnected] = useState(false);
    const [accountSelectVisible,setAccountSelectVisible] = useState(false);
    const { selectedChain, currentAccount,setCurrentAccount,currentTab } = useChainStore();
    const openSelect = useCallback(()=>{
        if(currentAccount){
            setAccountSelectVisible(true);
        }
    },[currentAccount]);

    const selectAccount = useCallback(async (ac:Account)=>{
        const account = await chainStorageUtils.setCurrentAccount(ac.address)
        setCurrentAccount(account);
        setAccountSelectVisible(false);
    },[]);
    const toSetting = useCallback(()=>{
        if(connected){
            navigate('/account/connenct-setting')
        }
    },[connected])

    useEffect(()=>{
        if(currentTab?.host&&currentAccount?.authHosts?.includes(currentTab.host)){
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
    return <div>
        <div className="home-t">
            <div className={`home-status ${connected?'link':''}`} onClick={toSetting}>
                <div className="icon"></div>
                {connected?currentTab.host:'未链接'}
            </div>
            <div className="home-user">
                <HeaderIcon color={currentAccount?.color} onClick={openSelect} classN='home-header' width={70} height={70}/>
                {
                    currentAccount ? <>
                        <div className="home-account">{currentAccount.name}</div>
                        <div className="home-account-code"><Text copyable>{currentAccount.address}</Text></div>
                    </> :
                        <div className="home-account">暂无数据，请先<span onClick={() => navigate('/accounts/new', { state: selectedChain })}>添加链账户</span></div>
                }

            </div>
        </div>
        <div>
            <div className="contract-ls-t">
                <div>合约列表</div>
                <div className="contract-ls-take" onClick={()=>navigate('/subscribe-contract/new')}>订阅</div>
            </div>
            <div className="contract-ls-">
                <ContractList />
            </div>
        </div>

        <footer>
            <ProductGuideLink />
        </footer>
        <AccountSelect onSelect={selectAccount} visible={accountSelectVisible} onClose={()=>setAccountSelectVisible(false)}/>
    </div>
}