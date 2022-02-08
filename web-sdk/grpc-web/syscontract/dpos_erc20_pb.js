/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

// source: syscontract/dpos_erc20.proto
/**
 * @fileoverview
 * @enhanceable
 * @suppress {missingRequire} reports error on implicit type usages.
 * @suppress {messageConventions} JS Compiler reports an error if a variable or
 *     field starts with 'MSG_' and isn't a translatable message.
 * @public
 */
// GENERATED CODE -- DO NOT EDIT!
/* eslint-disable */
// @ts-nocheck

var jspb = require('google-protobuf');
var goog = jspb;
var global = Function('return this')();

goog.exportSymbol('proto.syscontract.DPoSERC20Function', null, global);
/**
 * @enum {number}
 */
proto.syscontract.DPoSERC20Function = {
  GET_OWNER: 0,
  GET_DECIMALS: 1,
  TRANSFER: 2,
  TRANSFER_FROM: 3,
  GET_BALANCEOF: 4,
  APPROVE: 5,
  GET_ALLOWANCE: 6,
  BURN: 7,
  MINT: 8,
  TRANSFER_OWNERSHIP: 9,
  GET_TOTAL_SUPPLY: 10
};

goog.object.extend(exports, proto.syscontract);
