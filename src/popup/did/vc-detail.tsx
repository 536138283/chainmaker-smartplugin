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
import HeaderIcon from '../../components/heaederIcon';
import { HeaderCard } from '../../components/header-card';
import SvgIcon from '../../components/svg-icon';
import { formatDate } from '../../utils/utils';

export function VcDetailPage() {
  const location = useLocation();
  const { vcData } = location.state as {
    vcData: VcItem;
  };

  const { credentialSubject, template, issuanceDate, expirationDate, status, issuer } = vcData;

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
      value: credentialSubject.identityCardNumber,
    },
    {
      label: '手机号',
      value: credentialSubject.phone,
    },
    {
      label: '签发时间',
      value: formatDate(new Date(issuanceDate), 'YYYY-MM-DD HH:mm:ss'),
    },
    {
      label: '过期时间',
      value: formatDate(new Date(expirationDate), 'YYYY-MM-DD HH:mm:ss'),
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
      value: issuer,
    },
  ];
  return (
    <DetailPage title="数字证书详情" backUrl={'/'}>
      <HeaderCard
        icon={<SvgIcon width={40} height={40} name="identityCert" />}
        content={<p className="overflow-ellipsis font-16 font-bold">{credentialSubject.certificateName}</p>}
      />
      <div className="vc-detail">
        <div>
          {/* <p className="text-info-title">证书信息</p> */}
          <TextSectionInfo title={'证书信息'} sourceData={certInfo} />
        </div>
        <div>
          {/* <p className="text-info-title">签发机构信息</p> */}

          <TextSectionInfo title={'签发机构信息'} sourceData={issuerInfo} />
        </div>
      </div>
    </DetailPage>
  );
}
