
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Copy, Dropdown, Form, Input, List, message, Modal, Select, StyledProps, Text } from 'tea-component';
import { useChainStore } from '../popup/popup';
import { ContractTxItem, ContractType, SubscribeContractItem } from '../utils/storage';
import { formatDate } from '../utils/utils';


export interface TsxItemProps extends ContractTxItem, SubscribeContractItem, StyledProps {
    onClick?: () => void,
    href?: string,
    copyable?:boolean
}


const FtTxHeader = (props) => {
  console.log("FtTxHeader",props);
  const {to, FTPerName, amount, FTMinPrecision} = props;
  const num = isNaN(Number(amount)) ? 1 : Number(amount)
  const {currentAccount} = useChainStore()
  const txType = to === currentAccount.address ? "+": "-" ;
  return <div className={'flex-space-between'}>
  <div className={'txs-h3'}>
      {txType === "+" ? '转入' : '转出'}
  </div>
  <div className={'txs-h2'}>
  <Text theme={txType === "+" ? 'success' : 'danger'}>
  {
  `${txType} ${num.toFixed(FTMinPrecision)} ${FTPerName}`
  }
  </Text>
  </div>
</div>
}


export function TxsItem (props:TsxItemProps) {
    const {
      txId,
      contractType,
      timestamp,
      className,
      method,
      onClick,
      copyable = true,
      href
  } = props;
    return  <div className={'txs-item '+className} onClick={onClick}>
       
       {
        contractType==="FT"? <FtTxHeader  {...props} />:<div className="txs-h3">
          {method}
        </div>
       }
        <div className="flex-space-between tea-mt-2n">
          <div>
            {
              href ? <a className='text-blue' href={href} target="_blank">{`${txId.substring(0,10)}...${txId.substring(txId.length-10)}`}</a> : <span>{`${txId.substring(0,10)}...${txId.substring(txId.length-10)}`} </span>
            } 
            {copyable && <Copy text={txId} onCopy={()=>false} />}
          </div>
          <div>
            {
              formatDate(new Date(timestamp * 1000))
            }
          </div>
        </div>
      </div>
  }
  