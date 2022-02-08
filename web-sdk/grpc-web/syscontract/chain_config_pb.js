/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

// source: syscontract/chain_config.proto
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

goog.exportSymbol('proto.syscontract.ChainConfigFunction', null, global);
/**
 * @enum {number}
 */
proto.syscontract.ChainConfigFunction = {
  GET_CHAIN_CONFIG: 0,
  GET_CHAIN_CONFIG_AT: 1,
  CORE_UPDATE: 2,
  BLOCK_UPDATE: 3,
  TRUST_ROOT_ADD: 4,
  TRUST_ROOT_UPDATE: 5,
  TRUST_ROOT_DELETE: 6,
  NODE_ADDR_ADD: 7,
  NODE_ADDR_UPDATE: 8,
  NODE_ADDR_DELETE: 9,
  NODE_ORG_ADD: 10,
  NODE_ORG_UPDATE: 11,
  NODE_ORG_DELETE: 12,
  CONSENSUS_EXT_ADD: 13,
  CONSENSUS_EXT_UPDATE: 14,
  CONSENSUS_EXT_DELETE: 15,
  PERMISSION_ADD: 16,
  PERMISSION_UPDATE: 17,
  PERMISSION_DELETE: 18,
  NODE_ID_ADD: 19,
  NODE_ID_UPDATE: 20,
  NODE_ID_DELETE: 21,
  TRUST_MEMBER_ADD: 22,
  TRUST_MEMBER_UPDATE: 23,
  TRUST_MEMBER_DELETE: 24
};

goog.object.extend(exports, proto.syscontract);
