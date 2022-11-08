/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {Text} from 'tea-component';
import { ListContainer, ProductGuideLink } from '../utils/common';

export default function HomePage(){

    const navigate = useNavigate();
    const [contracts ,setContracts] = useState([]);

    return <div>
        <div className="home-t">
            <div className="home-status">
                <div className="icon"></div>
                {`未`}链接
            </div>
            <div className="home-user">
                <img className="home-header" src="/img/icon48.png"/>
                <div className="home-account">暂无数据，请先<span onClick={()=>navigate('/accounts/new')}>添加链账户</span></div>
                <div className="home-account">asdfadfasdfad</div>
                <div className="home-account-code"><Text copyable>asdfadfasdfad</Text></div>
            </div>
        </div>
        <div>
            <div className="contract-ls-t">
                <div>合约列表</div>
                <div className="contract-ls-take">订阅</div>
            </div>
            <div className="contract-ls-l"></div>
            <div className="contract-ls-c">
                <ListContainer items={contracts} notFound="暂无数据">
                    {contracts.map((cont)=>{
                        
                    })}
                </ListContainer>
            </div>
            <div className="contract-ls-"></div>
        </div>

        <footer>
            <ProductGuideLink/>
        </footer>
    </div>
}