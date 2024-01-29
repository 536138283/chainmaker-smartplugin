/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import { DetailPage } from '../../utils/common';
import { DidItem } from '../../utils/storage';

import { TextInfoItem, TextSectionInfo } from '../../components/text-info';

export function DidDetailPage() {
  const location = useLocation();
  const { didDocument } = location.state as {
    didDocument: DidItem;
  };

  // const { selectedChain, currentAccount } = useChainStore();
  // const accountId = currentAccount?.address;
  // const { chainId } = selectedChain;

  const { updateTime, createTime } = didDocument;

  // useEffect(() => {
  //   if (!accountId || !did) return;
  //   const data = await getDidDocument({ account: currentAccount, chainId, did });
  // }, [did]);

  const detailInfo: TextInfoItem[] = [
    {
      label: '创建时间',
      value: createTime,
    },
    {
      label: '更新时间',
      value: updateTime, // timestamp && formatDate(new Date(timestamp * 1000), 'YYYY-MM-DD HH:mm:ss'),
    },
    {
      label: '状态',
      value: '正常',
    },
  ];
  return (
    <DetailPage title="详情" backUrl={'/'}>
      <div className="section-box flex">
        <span className="identity-auth-icon"></span>
        <span>身份认证数字证书</span>
      </div>
      <div>
        <p className="text-info-title">证书信息</p>
        <TextSectionInfo sourceData={detailInfo} />
      </div>
    </DetailPage>
  );
}
