/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Form, Input, Select } from 'tea-component';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useAccounts } from '../utils/hooks';
import { ProductGuideLink, SignatureConfirmModal } from '../utils/common';
import { useLocation, useNavigate } from 'react-router-dom';
import { SendRequestParam } from '../event-page';
import { createContract, invokeContract, preCheckForSignature } from '../utils/utils';
import { useChainStore } from './popup';
import GlossaryGuide from '../utils/glossary-guide';
import chainStorageUtils from '../utils/storage';
import { ContractLogo } from '../components/contract-logo';



function SignaturePage() {
    const location = useLocation();
    const [contractRequest, setContractRequest] = useState<SendRequestParam>();
    const navigate = useNavigate();
    const {
        control,
        setValue,
        formState: { isValid },
    } = useForm({
        mode: 'onBlur',
    });
    const [contractList, setContractList] = useState([])
    const selectedChainId: string = useWatch({ name: 'chainId', control });
    const selectedAccountId: string = useWatch({ name: 'accountId', control });
    const { currentTab, selectedChain, setSelectedChain, currentAccount, chains } = useChainStore();
    const [chainOptions, setChainOptions] = useState([]);
    const [accounts, setAccounts] = useState([]);
    // const accounts = useAccounts(selectedChain?.chainId);
    const [loading, setLoading] = useState(false);
    const accountOptions = useMemo(() => {
        return accounts.map((item, index) => ({
            value: String(index),
            text: item.name,
        }));
    }, [accounts]);

    const signatureConfirmRef = useRef();
    useMemo(async () => {
        const contractList = [
            { contractName: "contractTest", contractType: "FT", FTMinPrecision: 4, FTPerName: "bt" },
            // {contractName:"contractTestOther", contractType:"OTHER"},
            // {contractName:"contractTestFT", contractType:"FT", FTMinPrecision:4, FTPerName:"bt"},
            // {contractName:"contractTestNFT", contractType:"NFT"}

        ] //await contractStoreUtils.getSubscribe(selectedAccountId)
        setContractList(contractList)
    }, [selectedAccountId])
    const onSubmit = useCallback(async () => {
        const doConfirm = async () => {
            try {
                setLoading(true);
                let currentChain = selectedChain
                chains.forEach((chain)=>{
                    if(chain.chainId === selectedChainId) {
                        currentChain = chain
                    }
                })
                if (!await preCheckForSignature(currentChain)) {
                    return;
                }
                console.log("======contractRequest: ",contractRequest,contractRequest.operation)
                if (contractRequest.operation === 'createUserContract') {
                    await createContract(currentChain.chainId,
                        accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
                } else {
                    await invokeContract(currentChain.chainId,
                        accounts[+selectedAccountId], contractRequest.body, contractRequest.ticket);
                    // 检查加入订阅
                    console.log("contractRequest.body", contractRequest.body, contractRequest.ticket)

                }
                navigate('/tx-logs');
                chainStorageUtils.setLastTransTime();
            } catch (e) {
            } finally {
                setLoading(false);
            }
        };
        if ((await chainStorageUtils.getLastTransTime())) {
            doConfirm();
        } else {
            // @ts-ignore
            signatureConfirmRef.current.show({
                confirm: doConfirm,
            });
        }

    }, [contractRequest, selectedChain, accounts, selectedAccountId, selectedChainId]);

    useEffect(() => {
        const state = location.state as SendRequestParam;
        chainStorageUtils.getChainAccounts(selectedChainId).then(accounts => {
            setAccounts(accounts);
            let index = 0;
            const address = state?.accountAddress || currentAccount.address;
            if (address) {
                const account = accounts.find(ac => ac.address === address);
                const ind = accounts.indexOf(account);
                if (ind > -1) {
                    index = ind
                }
            }
            setValue('accountId', String(index), { shouldValidate: true });
        })
    }, [selectedChainId]);

    const backToHome = useCallback(() => {
        navigate("/");
    }, []);
    useEffect(() => {
        const state = location.state as SendRequestParam;
        setContractRequest(state);
        setChainOptions(chains.map(chain => {
            return {
                value: chain.chainId,
                text: chain.chainName,
            }
        }))
        const chainId = state?.chainId || selectedChain.chainId || chains[0].chainId;
        setValue('chainId', chainId, { shouldValidate: true });
    }, [])


    return <div className={'signature'}>
        <div className='page-title'>请求发起交易</div>
        <div className="current-web-info">
            <img src={currentTab?.favIconUrl} />
            <div className="current-web-addr">
                {currentTab?.host}
            </div>
        </div>
        <Form layout={'vertical'}>
            <Form.Item
                label={<GlossaryGuide title={'待上链信息'} />}>
                <Input
                    size={'full'}
                    readOnly
                    multiline
                    value={JSON.stringify(contractRequest?.body)}
                />
            </Form.Item>
            <Controller
                control={control}
                rules={{
                    required: '请输入',
                }}
                name="chainId"
                render={({ field }) => (
                    <Form.Item
                        label={<GlossaryGuide title={'选择签名账户'} />}>
                        <Select
                            size={'full'}
                            matchButtonWidth
                            appearance="button"
                            options={chainOptions}
                            placeholder="区块链网络名称"
                            {...field}
                        />
                    </Form.Item>
                )}
            />
            <Controller
                control={control}
                rules={{
                    required: '请输入',
                }}
                name="accountId"
                render={({ field }) => (
                    <Form.Item>
                        <Select
                            size={'full'}
                            appearance="button"
                            matchButtonWidth
                            options={accountOptions}
                            placeholder="请选择账户"
                            {...field}
                        />
                    </Form.Item>
                )}
            />
        </Form>
        <div className={'flex-grow'} />
        <div className="page-options">
            <div className="connect-concel connect-bt" onClick={backToHome}>
                取消
            </div>
            <Button type={'primary'} className='connect-sub connect-bt' disabled={!isValid || !Boolean(contractRequest)}
                onClick={onSubmit} loading={loading}>确定发起</Button>
        </div>
        <SignatureConfirmModal ref={signatureConfirmRef} />

    </div>;
}

export default SignaturePage;


