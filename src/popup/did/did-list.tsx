import React from 'react';
import { DidItem } from '../../utils/storage';
import HeaderIcon from '../../components/heaederIcon';

export const DidListComponent = ({
  activeDid,
  didDocList,
  setActiveDid,
}: {
  activeDid: string;
  didDocList: DidItem[];
  setActiveDid: (did: string) => void;
}) => (
  <div className="account-ls">
    {didDocList?.map((item) => (
      <div key={item.id} className="flex-space-between">
        <div className="flex">
          <HeaderIcon
            // style={{
            //   cursor: props.accountClick ? 'pointer' : 'auto',
            // }}
            onClick={() => setActiveDid(item.id)}
            color={
              'blue'
              // item.color
            }
            classN="account-ls-header"
            width={40}
            height={40}
          />
          <div
            style={{
              cursor: 'pointer',
            }}
            onClick={() => setActiveDid(item.id)}
            className="account-ls-info"
          >
            <div className="account-ls-name">
              {item.id}
              {item.id === activeDid && <span className="account-ls-log">当前</span>}
            </div>
            <p>
              <span className="account-ls-addr">{item.accounts}</span>
              {/* <Copy text={ac.address} /> */}
            </p>
          </div>
        </div>
        <div>{item.id === activeDid && <img className="list-selected-icon" src="/img/select40.png" />}</div>
      </div>
    ))}
  </div>
);

export default DidListComponent;
