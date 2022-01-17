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


export function useTxLogs(chainSelected: Chain['chainId']) {
  const [logs, setLogs] = useState<TxLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<TxLog[]>([]);
  useEffect(() => {
    storageUtils.getTxLogs().then(res => {
      setLogs(res);
    });
  }, []);

  useEffect(() => {
    if (chainSelected) {
      setFilteredLogs(logs.filter(l => l.chainId === chainSelected));
    }
  }, [chainSelected, logs]);

  return filteredLogs;
}

