/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SubscribeContractItem } from '../../utils/storage';

import { FtDetailPage } from './transactions/ft-detail';
import { NftDetailPage } from './transactions/nft-detail';


 
export function TransactionDetailPage(props) {
    const location = useLocation();
    const { contractInfo } = location.state as { contractInfo:SubscribeContractItem, txInfo:any}
    const { contractType } = contractInfo
    switch(contractType){
        case "FT":
            return <FtDetailPage {...props} />
        case "NFT":
            return <NftDetailPage {...props} />
            default : return null;
    }
}