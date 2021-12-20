/*
 Copyright (C) BABEC. All rights reserved.
 Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
   SPDX-License-Identifier: Apache-2.0
 */
import grpc_web from "../grpc-web/common/block_pb";

import {JSEncrypt} from "jsencrypt";

import {v4 as uuidv4} from "uuid";

import {PAYLOAD_KEY, PAYLOAD_KEY_METHOD} from "./constValue";

import grpc_web0 from "../grpc-web/common/contract_pb";

import grpc_web01 from "../grpc-web/common/request_pb";

import grpc_web012 from "../grpc-web/common/result_pb";

import grpc_web0123 from "../grpc-web/common/rwset_pb";

import grpc_web01234 from "../grpc-web/common/transaction_pb";

import grpc_web012345 from "../grpc-web/syscontract/system_contract_pb";

import grpc_web0123456 from "../grpc-web/syscontract/chain_config_pb";

import grpc_web01234567 from "../grpc-web/syscontract/chain_query_pb";

import grpc_web012345678 from "../grpc-web/syscontract/contract_manage_pb";

import grpc_web0123456789 from "../grpc-web/syscontract/cert_manage_pb";

import grpc_web012345678910 from "../grpc-web/syscontract/subscribe_pb";

import grpc_web01234567891011 from "../grpc-web/syscontract/archive_pb";

import grpc_web0123456789101112 from "../grpc-web/accesscontrol/member_pb";

import grpc_web012345678910111213 from "../grpc-web/accesscontrol/policy_pb";

import grpc_web01234567891011121314 from "../grpc-web/api/rpc_node_grpc_web_pb";

import grpc_web0123456789101112131415 from "../grpc-web/config/chain_config_pb";

import grpc_web012345678910111213141516 from "../grpc-web/config/chainmaker_server_pb";

import grpc_web01234567891011121314151617 from "../grpc-web/config/local_config_pb";

import grpc_web0123456789101112131415161718 from "../grpc-web/config/log_config_pb";

import grpc_web012345678910111213141516171819 from "../grpc-web/discovery/discovery_pb";

import grpc_web01234567891011121314151617181920 from "../grpc-web/store/store_pb";

import sha256 from 'crypto-js/sha256';

const createLogger = (service) => {
  console.log(service);
  return console;
};

const logger = createLogger('util');

const common = {
  ...(grpc_web), ...(grpc_web0), ...(grpc_web01), ...(grpc_web012), ...(grpc_web0123), ...(grpc_web01234),
};

const sysContract = {
  ...(grpc_web0123456), ...(grpc_web012345), ...(grpc_web01234567), ...(grpc_web012345678), ...(grpc_web0123456789),
  ...(grpc_web012345678910), ...(grpc_web01234567891011),
};

const accesscontrol = {
  ...(grpc_web0123456789101112), ...(grpc_web012345678910111213),
};

const api = {
  ...(grpc_web01234567891011121314),
};

const config = {
  ...(grpc_web0123456789101112131415), ...(grpc_web012345678910111213141516), ...(grpc_web01234567891011121314151617), ...(grpc_web0123456789101112131415161718),
};

const discovery = {
  ...(grpc_web012345678910111213141516171819),
};

const store = {
  ...(grpc_web01234567891011121314151617181920),
};

const newTxID = () => {
  let id = `${uuidv4()}${uuidv4()}`;
  id = id.replace(/-/g, '');
  return id.replace(/-/g, '');
};

const signDataSha256 = (data, privateKey) => {
  const sign = new JSEncrypt();
  sign.setPrivateKey(privateKey);
  return sign.sign(data, sha256, "sha256");
};

const newEndorsement = (orgID, isFullCert, userCertBytes, payload, userPrivateKey) => {
  const payloadBytes = payload.serializeBinary();
  const signedData = signDataSha256(payloadBytes, userPrivateKey);
  const member = new accesscontrol.Member();
  member.setOrgId(orgID);
  member.setMemberType(isFullCert ? accesscontrol.MemberType.CERT : accesscontrol.MemberType.CERT_HASH);
  member.setMemberInfo(userCertBytes);
  const entry = new common.EndorsementEntry();
  entry.setSigner(member);
  entry.setSignature(signedData);
  return entry;
};

const newRequest = (orgID, userCertBytes, isFullCert, payload, userPrivateKey, endorsements = []) => {
  const request = new common.TxRequest();
  request.setPayload(payload);
  if (endorsements.length) {
    endorsements.forEach((endorsememt) => {
      request.addEndorsers(endorsememt);
    });
    // require.setEndorsementList(endorsements);
  }
  request.setSender(newEndorsement(orgID, isFullCert, userCertBytes, payload, userPrivateKey));

  return request;
};

const enum2str = (enumType, enumValue) => {
  // for (const k in enumType) if (enumType[k] == enumValue) return k;
  let result;
  Object.keys(enumType).forEach((key) => {
    if (enumType[key] === enumValue) result = key;
  });
  return result;
};

/**
 *
 * @param certbytes
 * @returns {Buffer}
 */
const pemDecode = (certbytes) => {
  let certStr = certbytes.toString();
  const tmpArr = certStr.split('\n');
  for (let i = tmpArr.length - 1; i >= 0; i--) {
    if (tmpArr[i].indexOf('---') === -1) {
      tmpArr.pop();
    } else {
      break;
    }
  }
  tmpArr.pop();
  tmpArr.shift();
  certStr = tmpArr.join('');
  return Buffer.from(certStr, 'base64');
};

const getCertHash = (certbytes, hashType) => {
  return sha256(certbytes).toString('hex');
};

const sleep = second => new Promise((resolve) => {
  setTimeout(() => {
    resolve();
  }, second * 1000);
});

const buildPayload = (config) => {
  const kv = Object.assign({}, config);
  if (!kv.txId) {
    kv.txId = newTxID();
  }
  kv.timestamp = Date.now() / 1000 | 0;
  kv.expirationTime = 0;
  let payload = new common.Payload();
  if (kv.parameters) {
    payload = buildKeyValuePair(payload, kv.parameters);
    delete kv.parameters;
  }
  Object.keys(kv).forEach((key) => {
    if (PAYLOAD_KEY.includes(key)) {
      logger.debug(PAYLOAD_KEY_METHOD[key], kv[key]);
      payload[PAYLOAD_KEY_METHOD[key]](kv[key]);
    }
  });
  return payload;
};

const buildKeyValuePair = (payload, kv) => {
  Object.keys(kv).forEach((key) => {
    const param = new common.KeyValuePair();
    param.setKey(key);
    if (kv[key] !== '') {
      if (kv[key].constructor === Uint8Array) {
        param.setValue(kv[key]);
      } else {
        param.setValue(Uint8Array.from(`${kv[key]}`));
      }
    }
    payload.addParameters(param);
  });
  return payload;
};

// writeUIntLE这个方法目前只支持48位无符号整数
// 虽然使用writeUInt32LE两次写入可以做到写入64位无符号整数
// 但是用户依旧无法输入64位无符号整数，所以暂时只能这样做，看看是不是可以让用户自己拼一个64位无符号整数buffer出来
const uint64ToBuffer = (value) => {
  const buf = Buffer(8);
  buf.fill(0);
  // 小端对齐
  if (value === -1) {
    // -1是这样的[255, 255, 255, 255, 255, 255, 255, 255]
    buf.writeUInt32LE(0xFFFFFFFF, 0);
    buf.writeUInt32LE(0xFFFFFFFF, 4);
  } else {
    buf.writeUIntLE(value, 0, 2);
  }
  return buf;
};

export default {
  common,
  sysContract,
  accesscontrol,
  api,
  config,
  discovery,
  store,
  createLogger,
  signDataSha256,
  newRequest,
  enum2str,
  newTxID,
  pemDecode,
  getCertHash,
  sleep,
  buildPayload,
  buildKeyValuePair,
  newEndorsement,
  uint64ToBuffer,
}
