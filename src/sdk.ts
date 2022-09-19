/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import { ChainMakerRequest, CreateUserContractRequest, InvokeUserContractRequest } from './event-page';

async function handler(request: ChainMakerRequest<any, any>) {
  request.operation !== 'debug' && console.log('sdk call, params', request);
  window.postMessage(request, '*');
}

window.chainMaker = {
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
  set debug(debug: boolean) {
    handler({
      body: {
        debug,
      },
      operation: 'debug',
    });
  },
};
