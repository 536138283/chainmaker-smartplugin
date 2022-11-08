/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React, { CSSProperties, memo, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SubscribeContractItem } from '../../utils/storage';

import { FtContractPage } from './contracts/ft-contract';
import { NftContractPage } from './contracts/nft-contract';
import { OtherContractPage } from './contracts/other-contract';

 
export function ContractDetailPage(props) {
    const location = useLocation();
    const contractInfo = location.state as SubscribeContractItem
    const { contractType } = contractInfo
    switch(contractType){
        case "FT":
            return <FtContractPage {...props} />
        case "NFT":
            return <NftContractPage {...props} />
        default:
            return <OtherContractPage {...props} />
    }
}