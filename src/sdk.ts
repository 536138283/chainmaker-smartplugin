/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import md5 from 'md5';
import { ChainMakerRequest, CreateUserContractRequest, InvokeUserContractRequest, SendRequestParam } from './event-page';

async function handler(request: ChainMakerRequest<any, any>) {
  request.operation !== 'debug' && console.log('sdk call, params', request);
  window.postMessage(request, '*');
}

const createResponeMessage = ()=>{
  const map = {};
  function addResponseMessage(ticket:string, fn:(value: unknown)=>void){
    map[ticket] = fn;
  }
  window.addEventListener('message', (event) => {
    if (event.source !== window) {
      return;
    }
    console.log("addEventListener response:",event);
    const { data, ticket, operation } = event.data;
    if(map[ticket]&&data){
      map[ticket](data);
    }
    if(typeof window.chainMaker?.on?.[operation] === 'function'){
      window.chainMaker.on?.[operation](data);
    }
  })
  return addResponseMessage;
}

const addResponseMessage = createResponeMessage();
window.chainMaker = {
  ...(window.chainMaker||{}),
  version: require('../package.json').version,
  createUserContract: (req: Omit<CreateUserContractRequest, 'operation'>) => {
    return handler({
      ...req,
      operation: 'createUserContract',
    });
  },
  invokeUserContract: (req: Omit<InvokeUserContractRequest, 'operation'>) => {
    return handler({
      ...req,
      operation: 'invokeUserContract',
    });
  },
  sendRequest: (operation: string, info?: any, callback?:(res:any)=>void) => {
    const ticket = md5(Math.random().toString());
    let params;
    if(typeof operation!== 'string'){
      callback = info;
      params = operation;
    }else{
      params = {
        ...info,
        operation,
      }
    }
    handler({
      ...params,
      ticket,
    });
    if(typeof callback==='function'){
      addResponseMessage(ticket, callback);
    }
  },
  set debug(debug: boolean) {
    handler({
      body: {
        debug,
      },
      operation: 'debug',
    });
  },
};

window.chainMaker?.on?.load();
