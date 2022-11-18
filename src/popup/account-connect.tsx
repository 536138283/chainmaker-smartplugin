import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { SendRequestParam } from "../event-page";
import { ConfirmModal } from "../utils/common";
import { Account } from "../utils/interface";
import chainStorageUtils from "../utils/storage";
import { getNowSeconds, sendMessageToContentScript } from "../utils/utils";
import { AccountListComponent } from "./account/account-list";
import { useChainStore } from "./popup";
export default function AccountConnect() {
    const location = useLocation();
    const pageState = location.state as SendRequestParam;
    const navigate = useNavigate();
    const { currentTab, selectedChain, setSelectedChain, chains } = useChainStore();
    const [accounts, setAccounts] = useState<Account[]>([]);
    const switchConfirmRef = useRef<typeof ConfirmModal>();
    useEffect(() => {
        if(!pageState){
            return;
        }
        console.log(pageState);
        if (pageState?.chainId && pageState.chainId != selectedChain.chainId) {
            // @ts-ignore
            switchConfirmRef.current.show({
                confirm: async () => {
                    const chain = chains.find(item => item.chainId === pageState.chainId);
                    await chainStorageUtils.setSelectedChain(chain);
                    setSelectedChain(chain);
                    const accounts = await chainStorageUtils.getCurrentChainAccounts()
                    setAccounts(accounts);
                },
                close: () => {
                    navigate('/');
                }
            })
            return;
        }
        chainStorageUtils.getCurrentChainAccounts().then(res => {
            setAccounts(res);
        });
    }, [pageState,chains]);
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
        const { chainName, chainId } = selectedChain;
        sendMessageToContentScript({
            operation: pageState.operation,
            ticket: pageState.ticket,
            data: {
                status: 'done',
                timestamp: getNowSeconds(),
                info: {
                    accounts: ac.map(account => {
                        const { color, address, isCurrent } = account;
                        return { color, address, isCurrent };
                    }),
                    chain: { chainName, chainId }
                }
            },
        });
        navigate("/");
    }, [accounts, pageState]);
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
            <AccountListComponent
                accountClick={updateAccount}
                accounts={accounts}
                options={(acc) => (<div className="connect-list_op" onClick={()=>updateAccount(acc)}>
                    {acc.authHosts?.indexOf(currentTab.host) > -1 && <img src='/img/select40.png' />}
                </div>)
                } />
        </div>
        <div className="connect-options">
            <div className="connect-concel connect-bt" onClick={backToHome}>
                取消
            </div>
            <div className="connect-sub connect-bt" onClick={subAuth}>
                接受链接
            </div>
        </div>

        <ConfirmModal title={'切换网络'} confirmBtnText={'确定切换'}
            ref={switchConfirmRef}>
            {`Dapp请求切换到${pageState?.chainId}区块链网络，请确定是否要切换。`}
        </ConfirmModal>
    </div>
}