import { useEffect, useState } from 'react';
import { Account, Chain, TxLog } from './interface';
import chainStorageUtils from './storage';

export function useAccounts(chainId: Chain['chainId']) {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    chainId && chainStorageUtils.getChainAccounts(chainId).then(res => {
      setAccounts(res);
    });
  }, [chainId]);
  return accounts;
}


export function useTxLogs(chainSelected: Chain['chainId']) {
  const [logs, setLogs] = useState<TxLog[]>([]);
  useEffect(() => {
    chainSelected && chainStorageUtils.getTxLogs(chainSelected).then(res => {
      setLogs(res);
    });
  }, [chainSelected]);

  return logs;
}

