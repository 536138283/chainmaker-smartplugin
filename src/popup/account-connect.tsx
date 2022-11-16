import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SendRequestParam } from "../event-page";
import { Account } from "../utils/interface";
import chainStorageUtils from "../utils/storage";
import { getNowSeconds, sendMessageToContentScript } from "../utils/utils";
import { AccountListComponent } from "./account/account-list";
import { useChainStore } from "./popup";
export default function AccountConnect() {
    const location = useLocation();
    const navigate = useNavigate();
    const { currentTab, selectedChain } = useChainStore();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [pageSate, setPageState] = useState<SendRequestParam>();
    useEffect(() => {
        if (location.state) {
            setPageState(location.state as any);
        }
    }, [location.state]);
    useEffect(() => {
        chainStorageUtils.getCurrentChainAccounts().then(res => {
            setAccounts(res);
        });
    }, []);
    const updateAccount = useCallback((ac: Account) => {
        const ind = ac.authHosts?.indexOf(currentTab.host);
        if (ind > -1) {
            ac.authHosts.splice(ind, 1);
        } else {
            if (!ac.authHosts) {
                ac.authHosts = [];
            }
            ac.authHosts.push(currentTab.host);
        }
        setAccounts(accounts.slice());
    }, [accounts]);
    const backToHome = useCallback(() => {
        navigate("/");
    }, []);
    const subAuth = useCallback(() => {
        chainStorageUtils.setCurrentChainAccount(accounts);
        const ac = accounts.filter((item) => {
            return item.authHosts?.indexOf(currentTab.host) > -1;
        })
        const {chainName,chainId} = selectedChain;
        sendMessageToContentScript({
            operation: 'openConnect',
            ticket: pageSate.ticket,
            data: {
                status: 'done',
                timestamp: getNowSeconds(),
                info: {
                    accounts:ac.map(account=>{
                        const {color,address,isCurrent} = account;
                        return {color,address,isCurrent};
                    }),
                    chain: {chainName,chainId}
                }
            },
        });
        navigate("/");
    }, [accounts, pageSate]);
    // console.log(currentTab);
    useEffect(() => {
        console.log(currentTab);
    }, [currentTab])
    return <div>
        <div className="connect-web-info">
            <img src={currentTab.favIconUrl} />
            <div className="connect-web-addr">
                {currentTab.host}
            </div>
        </div>
        <div className="connect-warning">
            申请建立连接，授权后将允许该站点访问区块链网络信息、链账户信息、以及发起交易申请的权限。
        </div>
        <div className="connect-account">
            <AccountListComponent accountClick={updateAccount} accounts={accounts} options={(acc) => (<div className="connect-list_op">
                {acc.authHosts?.indexOf(currentTab.host) > -1 && <img src='/img/select40.png' />}
            </div>)
            } />
        </div>
        <div className="connect-options">
            <div className="connect-concel connect-bt" onClick={backToHome}>
                拒绝
            </div>
            <div className="connect-sub connect-bt" onClick={subAuth}>
                接受链接
            </div>
        </div>
    </div>
}