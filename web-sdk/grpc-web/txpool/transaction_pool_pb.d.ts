/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import * as jspb from 'google-protobuf'

import * as common_transaction_pb from '../common/transaction_pb';


export class TxPoolSignal extends jspb.Message {
  getSignalType(): SignalType;
  setSignalType(value: SignalType): TxPoolSignal;

  getChainId(): string;
  setChainId(value: string): TxPoolSignal;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): TxPoolSignal.AsObject;
  static toObject(includeInstance: boolean, msg: TxPoolSignal): TxPoolSignal.AsObject;
  static serializeBinaryToWriter(message: TxPoolSignal, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): TxPoolSignal;
  static deserializeBinaryFromReader(message: TxPoolSignal, reader: jspb.BinaryReader): TxPoolSignal;
}

export namespace TxPoolSignal {
  export type AsObject = {
    signalType: SignalType,
    chainId: string,
  }
}

export class TxBatch extends jspb.Message {
  getBatchId(): number;
  setBatchId(value: number): TxBatch;

  getNodeId(): string;
  setNodeId(value: string): TxBatch;

  getSize(): number;
  setSize(value: number): TxBatch;

  getTxsList(): Array<common_transaction_pb.Transaction>;
  setTxsList(value: Array<common_transaction_pb.Transaction>): TxBatch;
  clearTxsList(): TxBatch;
  addTxs(value?: common_transaction_pb.Transaction, index?: number): common_transaction_pb.Transaction;

  getTxIdsMapMap(): jspb.Map<string, number>;
  clearTxIdsMapMap(): TxBatch;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): TxBatch.AsObject;
  static toObject(includeInstance: boolean, msg: TxBatch): TxBatch.AsObject;
  static serializeBinaryToWriter(message: TxBatch, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): TxBatch;
  static deserializeBinaryFromReader(message: TxBatch, reader: jspb.BinaryReader): TxBatch;
}

export namespace TxBatch {
  export type AsObject = {
    batchId: number,
    nodeId: string,
    size: number,
    txsList: Array<common_transaction_pb.Transaction.AsObject>,
    txIdsMapMap: Array<[string, number]>,
  }
}

export enum SignalType {
  NO_EVENT = 0,
  TRANSACTION_INCOME = 1,
  BLOCK_PROPOSE = 2,
}
