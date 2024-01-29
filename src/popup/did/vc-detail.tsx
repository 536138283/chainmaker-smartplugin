/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import React from 'react';
import { useLocation } from 'react-router-dom';
import { DetailPage } from '../../utils/common';
import { VcItem } from '../../utils/storage';

import { TextInfoItem, TextSectionInfo } from '../../components/text-info';

export function VcDetailPage() {
  const location = useLocation();
  const { vcData } = location.state as {
    vcData: VcItem;
  };

  const { credentialSubject, template, issuanceDate, expirationDate, status, issUer } = vcData;

  // useEffect(() => {
  //   if (!accountId) return;
  //   queryNFTNewestTxs({
  //     chainId: selectedChain.chainId,
  //     account: currentAccount,
  //     contractName: contractInfo.contractName,
  //     tokenId,
  //   }).then((txsInfo) => {
  //     setNFTTxsInfo(txsInfo);
  //   });
  // }, [tokenId]);

  const certInfo: TextInfoItem[] = [
    {
      label: '证书名称',
      value: credentialSubject.certificateName,
    },
    {
      label: '证书模版ID',
      value: template.id,
    },
    {
      label: '证书类型',
      value: template.id,
    },
    {
      label: '姓名',
      value: credentialSubject.name,
    },
    {
      label: '证件号码',
      value: credentialSubject.idNumber,
    },
    {
      label: '手机号',
      value: credentialSubject.phoneNumber,
    },
    {
      label: '签发时间',
      value: issuanceDate,
    },
    {
      label: '过期时间',
      value: expirationDate,
    },
    {
      label: '状态',
      value: status,
    },
    // {
    //   label: '交易时间',
    //   value: timestamp && formatDate(new Date(timestamp * 1000), 'YYYY-MM-DD HH:mm:ss'),
    // },
  ];
  const issuerInfo: TextInfoItem[] = [
    {
      label: '机构名称',
      value: credentialSubject.issuerName,
    },
    {
      label: '机构DID',
      value: issUer,
    },
  ];
  return (
    <DetailPage title="数字证书详情" backUrl={'/'}>
      <div className="section-box flex">
        <span className="identity-auth-icon"></span>
        <span>身份认证数字证书</span>
      </div>
      <div>
        <p className="text-info-title">证书信息</p>
        <TextSectionInfo sourceData={certInfo} />
      </div>
      <div>
        <p className="text-info-title">签发机构信息</p>
        <TextSectionInfo sourceData={issuerInfo} />
      </div>
    </DetailPage>
  );
}
