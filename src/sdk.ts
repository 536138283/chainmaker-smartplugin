/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import { CreateUserContractRequest, InvokeUserContractRequest } from './event-page';

async function handler(request:
  CreateUserContractRequest | InvokeUserContractRequest,
) {
  console.log('sdk call, params', request);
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
};
