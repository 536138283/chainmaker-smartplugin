/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import * as jspb from 'google-protobuf'

import * as common_block_pb from '../common/block_pb';
import * as common_rwset_pb from '../common/rwset_pb';
import * as common_result_pb from '../common/result_pb';


export class SerializedBlock extends jspb.Message {
  getHeader(): common_block_pb.BlockHeader | undefined;
  setHeader(value?: common_block_pb.BlockHeader): SerializedBlock;
  hasHeader(): boolean;
  clearHeader(): SerializedBlock;

  getDag(): common_block_pb.DAG | undefined;
  setDag(value?: common_block_pb.DAG): SerializedBlock;
  hasDag(): boolean;
  clearDag(): SerializedBlock;

  getTxIdsList(): Array<string>;
  setTxIdsList(value: Array<string>): SerializedBlock;
  clearTxIdsList(): SerializedBlock;
  addTxIds(value: string, index?: number): SerializedBlock;

  getAdditionalData(): common_block_pb.AdditionalData | undefined;
  setAdditionalData(value?: common_block_pb.AdditionalData): SerializedBlock;
  hasAdditionalData(): boolean;
  clearAdditionalData(): SerializedBlock;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SerializedBlock.AsObject;
  static toObject(includeInstance: boolean, msg: SerializedBlock): SerializedBlock.AsObject;
  static serializeBinaryToWriter(message: SerializedBlock, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SerializedBlock;
  static deserializeBinaryFromReader(message: SerializedBlock, reader: jspb.BinaryReader): SerializedBlock;
}

export namespace SerializedBlock {
  export type AsObject = {
    header?: common_block_pb.BlockHeader.AsObject,
    dag?: common_block_pb.DAG.AsObject,
    txIdsList: Array<string>,
    additionalData?: common_block_pb.AdditionalData.AsObject,
  }
}

export class BlockWithRWSet extends jspb.Message {
  getBlock(): common_block_pb.Block | undefined;
  setBlock(value?: common_block_pb.Block): BlockWithRWSet;
  hasBlock(): boolean;
  clearBlock(): BlockWithRWSet;

  getTxrwsetsList(): Array<common_rwset_pb.TxRWSet>;
  setTxrwsetsList(value: Array<common_rwset_pb.TxRWSet>): BlockWithRWSet;
  clearTxrwsetsList(): BlockWithRWSet;
  addTxrwsets(value?: common_rwset_pb.TxRWSet, index?: number): common_rwset_pb.TxRWSet;

  getContractEventsList(): Array<common_result_pb.ContractEvent>;
  setContractEventsList(value: Array<common_result_pb.ContractEvent>): BlockWithRWSet;
  clearContractEventsList(): BlockWithRWSet;
  addContractEvents(value?: common_result_pb.ContractEvent, index?: number): common_result_pb.ContractEvent;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BlockWithRWSet.AsObject;
  static toObject(includeInstance: boolean, msg: BlockWithRWSet): BlockWithRWSet.AsObject;
  static serializeBinaryToWriter(message: BlockWithRWSet, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BlockWithRWSet;
  static deserializeBinaryFromReader(message: BlockWithRWSet, reader: jspb.BinaryReader): BlockWithRWSet;
}

export namespace BlockWithRWSet {
  export type AsObject = {
    block?: common_block_pb.Block.AsObject,
    txrwsetsList: Array<common_rwset_pb.TxRWSet.AsObject>,
    contractEventsList: Array<common_result_pb.ContractEvent.AsObject>,
  }
}

export enum DbType {
  INVALID_DB = 0,
  BLOCK_DB = 1,
  BLOCK_INDEX_DB = 2,
  TX_DB = 3,
  TX_INDEX_DB = 4,
  SOFT_DB = 5,
  STATE_DB = 6,
  READ_WRITE_DB = 7,
}
