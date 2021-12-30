import { useEffect, useState } from 'react';
import { Account, Chain, TxLog } from './interface';
import storageUtils from './storage';

/**
 *
 */
export function useChains() {
  const [chains, setChains] = useState<Chain[]>([]);
  useEffect(() => {
    storageUtils.getChains().then(res => {
      setChains(res);
    });
  }, []);
  return chains;
}


export function useAccounts(chainId: Chain['chainId']) {
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    chainId && storageUtils.getChainAccounts(chainId).then(res => {
      setAccounts(res);
    });
  }, [chainId]);
  return accounts;
}


export function useTxLogs() {
  const [logs, setLogs] = useState<TxLog[]>([]);

  useEffect(() => {
    storageUtils.getTxLogs().then(res => {
      setLogs(res);
    });
  }, []);

  return logs;
}

