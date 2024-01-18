import React, { CSSProperties, memo, useEffect, useState } from 'react';

import { useNavigate } from 'react-router-dom';

import { useChainStore } from '../popup';

import { ContractLogo } from '../../components/contract-logo';
import { contractStoreUtils, SubscribeContractItem } from '../../utils/storage';
import { Copy, Icon, List, Status } from 'tea-component';
import '../../iconsvg/index';
import { balanceOf } from '../../utils/utils';
import { FixedSizeList } from 'react-window';
import { CONTRACT_TYPE } from '../../config/contract';

const Row = (vcList) =>
  // eslint-disable-next-line react/display-name
  memo(({ index, style }: { index: number; style: CSSProperties }) => {
    const vc = vcList[index];
    const navigate = useNavigate();
    return (
      <div key={index} style={style}>
        <List.Item
          className={'flex-space-between contract-list-item'}
          onClick={() => {
            navigate(`/did/vc-detail`, {
              state: { ...vc },
            });
          }}
        >
          <div className="flex">
            {/* <ContractLogo logoToken={contract.contractIcon} size={28} /> */}
            <div className="txs-h3 contract-item-name">
              {'    name'}

              {}
            </div>
          </div>
          <div className="contract-item-right"></div>
        </List.Item>
      </div>
    );
  });

export function DidInfo({ ...props }) {
  // const location = useLocation();
  // const navigate = useNavigate();

  const [vcList, setVcList] = useState([]);
  const [did, setDid] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { selectedChain, currentAccount } = useChainStore();
  const accountId = currentAccount?.address;
  const chainId = selectedChain?.chainId;
  useEffect(() => {
    if (!chainId || !accountId) return;
  }, [chainId, accountId]);

  return (
    <List {...props}>
      {!isLoading && !did ? (
        <Status icon={'blank'} size={'l'} title={'暂无数据'} className="cancel-bold" />
      ) : (
        <>
          <List.Item className={'flex-space-between contract-list-item'} onClick={() => {}}>
            <div className="flex">
              {/* <ContractLogo logoToken={contract.contractIcon} size={28} /> */}
              <div className="txs-h3 contract-item-name">{did}</div>
            </div>
            <div className="contract-item-right">
              <Copy text={did} onCopy={() => false} />
            </div>
          </List.Item>
          {!vcList.length ? (
            <Status icon={'blank'} size={'l'} title={'暂无证书'} className="cancel-bold" />
          ) : (
            <FixedSizeList
              height={245}
              itemCount={vcList.length}
              itemSize={57}
              width={'100%'}
              className={'txlogs-vtable'}
            >
              {Row(vcList)}
            </FixedSizeList>
          )}
        </>
      )}
    </List>
  );
}
