import React, { useEffect, useState } from "react"
import { Account } from "../../../utils/interface";
import chainStorageUtils from "../../../utils/storage";
import { useChainStore } from "../../popup";
import HeaderIcon from "./heaeder";

export default function AccountList(props:{
    options:(account:Account)=>React.ReactNode;
}){

  const [accounts, setAccounts] = useState<Account[]>([]);
  const chainSelected = useChainStore(state => state.selectedChain);

  useEffect(() => {
    if (!chainSelected) {
      return;
    }
    chainStorageUtils.getChainAccounts(chainSelected.chainId).then(res => {
      setAccounts(res);
    });
  }, [chainSelected]);
    return <div className="account_ls">
       {accounts?.map(ac=> (<div className="account_item">
            <HeaderIcon/>
       </div>))}
    </div>
}