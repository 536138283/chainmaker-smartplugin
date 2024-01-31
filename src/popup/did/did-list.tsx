import React from 'react';
import { DidItem } from '../../utils/storage';
import HeaderIcon from '../../components/heaederIcon';
import './did.less';
export const DidListComponent = ({
  activeDid,
  didDocList,
  setActiveDid,
}: {
  activeDid: string;
  didDocList: DidItem[];
  setActiveDid: (did: string) => void;
}) => (
  <div className="did-auth-list">
    {didDocList?.map((item) => (
      <div key={item.id} className="flex-space-between">
        <div className="flex">
          <HeaderIcon
            // style={{
            //   cursor: props.accountClick ? 'pointer' : 'auto',
            // }}
            onClick={() => setActiveDid(item.id)}
            color={
              'blue&yellow'
              // item.color
            }
            width={40}
            height={40}
          />
          <div
            style={{
              cursor: 'pointer',
            }}
            onClick={() => setActiveDid(item.id)}
            className="did-item-content ml-2n"
          >
            <div className="flex">
              <p className="did-item-name ">{item.accounts[0].name || '啊count111v啊count111v啊count111v'}</p>
              {item.id === activeDid && <span className="item-selected-tag">当前</span>}
            </div>

            <p className="did-item-id">{item.id}</p>
          </div>
        </div>
        {item.id === activeDid && <img className="item-selected-icon" src="/img/select40.png" />}
      </div>
    ))}
  </div>
);

export default DidListComponent;
