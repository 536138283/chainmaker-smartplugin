/*
 Copyright (C) BABEC. All rights reserved.
 Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
   SPDX-License-Identifier: Apache-2.0
 */
import crypto from "crypto-js";

import winston from "winston";

import {v4 as uuidv4} from "uuid";

import fs from "fs";

import {PAYLOAD_KEY, PAYLOAD_KEY_METHOD} from "./constValue";

import chainmaker from "../../chainmaker/common/block_pb";

import chainmaker0 from "../../chainmaker/common/contract_pb";

import chainmaker01 from "../../chainmaker/common/request_pb";

import chainmaker012 from "../../chainmaker/common/result_pb";

import chainmaker0123 from "../../chainmaker/common/rwset_pb";

import chainmaker01234 from "../../chainmaker/common/transaction_pb";

import chainmaker012345 from "../../chainmaker/syscontract/chain_config_pb";

import chainmaker0123456 from "../../chainmaker/syscontract/system_contract_pb";

import chainmaker01234567 from "../../chainmaker/syscontract/chain_query_pb";

import chainmaker012345678 from "../../chainmaker/syscontract/contract_manage_pb";

import chainmaker0123456789 from "../../chainmaker/syscontract/cert_manage_pb";

import chainmaker012345678910 from "../../chainmaker/syscontract/subscribe_pb";

import chainmaker01234567891011 from "../../chainmaker/syscontract/archive_pb";

import chainmaker0123456789101112 from "../../chainmaker/accesscontrol/member_pb";

import chainmaker012345678910111213 from "../../chainmaker/accesscontrol/policy_pb";

import chainmaker01234567891011121314 from "../../chainmaker/api/rpc_node_grpc_pb";

import chainmaker0123456789101112131415 from "../../chainmaker/config/chain_config_pb";

import chainmaker012345678910111213141516 from "../../chainmaker/config/chainmaker_server_pb";

import chainmaker01234567891011121314151617 from "../../chainmaker/config/local_config_pb";

import chainmaker0123456789101112131415161718 from "../../chainmaker/config/log_config_pb";

import chainmaker012345678910111213141516171819 from "../../chainmaker/discovery/discovery_pb";

import chainmaker01234567891011121314151617181920 from "../../chainmaker/store/store_pb";

const createLogger = (service) => {
  console.log(service);
  return console;
};

const logger = createLogger('util');

const common = {
  ...(chainmaker),
  ...(chainmaker0),
  // ...require('../../chainmaker/common/multi_sign_pb'),
  ...(chainmaker01),
  ...(chainmaker012),
  ...(chainmaker0123),
  ...(chainmaker01234),
};

const sysContract = {
  ...(chainmaker012345),
  ...(chainmaker0123456),
  ...(chainmaker01234567),
  ...(chainmaker012345678),
  ...(chainmaker0123456789),
  ...(chainmaker012345678910),
  ...(chainmaker01234567891011),
};

const accesscontrol = {
  ...(chainmaker0123456789101112),
  ...(chainmaker012345678910111213),
};

const api = {
  ...(chainmaker01234567891011121314),
};

const config = {
  ...(chainmaker0123456789101112131415),
  ...(chainmaker012345678910111213141516),
  ...(chainmaker01234567891011121314151617),
  ...(chainmaker0123456789101112131415161718),
};

const discovery = {
  ...(chainmaker012345678910111213141516171819),
};

const store = {
  ...(chainmaker01234567891011121314151617181920),
};

const newTxID = () => {
  let id = `${uuidv4()}${uuidv4()}`;
  id = id.replace(/-/g, '');
  return id.replace(/-/g, '');
};

// const getRequestUnsignedRaw = (request) => {
//   const headerBytes = request.getHeader().serializeBinary();
//   return Buffer.concat([headerBytes, request.getPayload()]);
// };

// const signTx = (request, privateKey) => {
//   const rawData = getRequestUnsignedRaw(request);
//   const signedData = signDataSha256(rawData, privateKey);
//   request.setSignature(signedData);
// };

// const newRequestHeader = (txId, chainID, txType, orgID, userCertBytes, isFullCert) => {
//   const header = new common.TxHeader();
//   header.setChainId(chainID);
//   header.setTxType(txType);
//   header.setTxId(txId);
//   header.setTimestamp(Date.now() / 1000 | 0);
//   header.setExpirationTime(0);

//   header.setSender(newSender(orgID, userCertBytes, isFullCert));

//   return header;
// };

const signDataSha256 = (data, privateKey) => {
  const sign = crypto.createSign('sha256');
  sign.update(data);
  return sign.sign(privateKey);
};

const newSender = (orgID, userCertBytes, isFullCert) => {
  const sender = new accesscontrol.SerializedMember();
  sender.setOrgId(orgID);
  sender.setMemberInfo(userCertBytes);
  sender.setIsFullCert(isFullCert);
  return sender;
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

const mergeContractMgmtPayload = (payloadByteList, enumType) => {
  const mergedPayload = enumType.deserializeBinary(payloadByteList[0]);
  const endorsementList = mergedPayload.getEndorsementList();
  mergedPayload.setEndorsementList(null);
  const baseContent = mergedPayload.serializeBinary();

  for (const payload of payloadByteList.slice(1)) {
    const tmpPayload = new enumType.deserializeBinary(payload);

    const tmpEndorsementList = tmpPayload.getEndorsementList();
    tmpPayload.setEndorsementList(null);
    const tmpContent = tmpPayload.serializeBinary();
    if (0 !== Buffer.compare(baseContent, tmpContent)) {
      logger.error(
        'payload content not match! base:\n',
        JSON.stringify(mergedPayload.toObject, null, 4),
        ', target:\n',
        JSON.stringify(tmpPayload.toObject, null, 4),
      );
      return null;
    }
    for (const endorsement of tmpEndorsementList) {
      endorsementList.push(endorsement);
    }
  }

  mergedPayload.setEndorsementList(endorsementList);

  return mergedPayload;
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

const loadPrivateKey = (keyPathFile) => {
  const keyBytes = fs.readFileSync(keyPathFile);
  const privateKey = crypto.createPrivateKey(keyBytes);
  return privateKey;
};

const signPayload = (payload, userSignKeyBytes, userSignCertBytes, orgID, isFullCert) => {
  const payloadBytes = payload.serializeBinary();

  /* 2. sign payload */
  const signedData = signDataSha256(payloadBytes, userSignKeyBytes);

  /* isFullCert default to true for the time being */
  const sender = newSender(orgID, userSignCertBytes, isFullCert);

  const entry = new common.EndorsementEntry();
  entry.setSigner(sender);
  entry.setSignature(signedData);

  payload.addEndorsement(entry);

  const signedPayloadBytes = payload.serializeBinary();

  return signedPayloadBytes;
};

const enum2str = (enumType, enumValue) => {
  // for (const k in enumType) if (enumType[k] == enumValue) return k;
  let result;
  Object.keys(enumType).forEach((key) => {
    if (enumType[key] === enumValue) result = key;
  });
  return result;
};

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
  const certDer = pemDecode(certbytes);
  const hash = crypto.createHash(hashType);
  hash.update(certDer);
  return hash.digest().toString('hex');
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
      if (Buffer.isBuffer(kv[key])) {
        param.setValue(kv[key]);
      } else {
        param.setValue(Buffer.from(`${kv[key]}`));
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

const main = {
  common,
  sysContract,
  accesscontrol,
  api,
  config,
  discovery,
  store,
  createLogger,
  signDataSha256,
  newSender,
  mergeContractMgmtPayload,
  newRequest,
  loadPrivateKey,
  signPayload,
  enum2str,
  newTxID,
  pemDecode,
  getCertHash,
  sleep,
  buildPayload,
  buildKeyValuePair,
  newEndorsement,
  uint64ToBuffer,
};

export default main;
