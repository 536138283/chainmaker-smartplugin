/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */

import * as jspb from 'google-protobuf'

import * as common_block_pb from '../../common/block_pb';
import * as common_request_pb from '../../common/request_pb';


export class QuorumCert extends jspb.Message {
  getBlockId(): Uint8Array | string;
  getBlockId_asU8(): Uint8Array;
  getBlockId_asB64(): string;
  setBlockId(value: Uint8Array | string): QuorumCert;

  getHeight(): number;
  setHeight(value: number): QuorumCert;

  getLevel(): number;
  setLevel(value: number): QuorumCert;

  getNewView(): boolean;
  setNewView(value: boolean): QuorumCert;

  getEpochId(): number;
  setEpochId(value: number): QuorumCert;

  getVotesList(): Array<VoteData>;
  setVotesList(value: Array<VoteData>): QuorumCert;
  clearVotesList(): QuorumCert;
  addVotes(value?: VoteData, index?: number): VoteData;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): QuorumCert.AsObject;
  static toObject(includeInstance: boolean, msg: QuorumCert): QuorumCert.AsObject;
  static serializeBinaryToWriter(message: QuorumCert, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): QuorumCert;
  static deserializeBinaryFromReader(message: QuorumCert, reader: jspb.BinaryReader): QuorumCert;
}

export namespace QuorumCert {
  export type AsObject = {
    blockId: Uint8Array | string,
    height: number,
    level: number,
    newView: boolean,
    epochId: number,
    votesList: Array<VoteData.AsObject>,
  }
}

export class ConsensusInfo extends jspb.Message {
  getQc(): QuorumCert | undefined;
  setQc(value?: QuorumCert): ConsensusInfo;
  hasQc(): boolean;
  clearQc(): ConsensusInfo;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ConsensusInfo.AsObject;
  static toObject(includeInstance: boolean, msg: ConsensusInfo): ConsensusInfo.AsObject;
  static serializeBinaryToWriter(message: ConsensusInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ConsensusInfo;
  static deserializeBinaryFromReader(message: ConsensusInfo, reader: jspb.BinaryReader): ConsensusInfo;
}

export namespace ConsensusInfo {
  export type AsObject = {
    qc?: QuorumCert.AsObject,
  }
}

export class SyncInfo extends jspb.Message {
  getHighestQc(): QuorumCert | undefined;
  setHighestQc(value?: QuorumCert): SyncInfo;
  hasHighestQc(): boolean;
  clearHighestQc(): SyncInfo;

  getHighestTc(): QuorumCert | undefined;
  setHighestTc(value?: QuorumCert): SyncInfo;
  hasHighestTc(): boolean;
  clearHighestTc(): SyncInfo;

  getHighestTcLevel(): number;
  setHighestTcLevel(value: number): SyncInfo;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): SyncInfo.AsObject;
  static toObject(includeInstance: boolean, msg: SyncInfo): SyncInfo.AsObject;
  static serializeBinaryToWriter(message: SyncInfo, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): SyncInfo;
  static deserializeBinaryFromReader(message: SyncInfo, reader: jspb.BinaryReader): SyncInfo;
}

export namespace SyncInfo {
  export type AsObject = {
    highestQc?: QuorumCert.AsObject,
    highestTc?: QuorumCert.AsObject,
    highestTcLevel: number,
  }
}

export class ProposalData extends jspb.Message {
  getBlock(): common_block_pb.Block | undefined;
  setBlock(value?: common_block_pb.Block): ProposalData;
  hasBlock(): boolean;
  clearBlock(): ProposalData;

  getHeight(): number;
  setHeight(value: number): ProposalData;

  getLevel(): number;
  setLevel(value: number): ProposalData;

  getProposer(): Uint8Array | string;
  getProposer_asU8(): Uint8Array;
  getProposer_asB64(): string;
  setProposer(value: Uint8Array | string): ProposalData;

  getProposerIdx(): number;
  setProposerIdx(value: number): ProposalData;

  getEpochId(): number;
  setEpochId(value: number): ProposalData;

  getJustifyQc(): QuorumCert | undefined;
  setJustifyQc(value?: QuorumCert): ProposalData;
  hasJustifyQc(): boolean;
  clearJustifyQc(): ProposalData;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ProposalData.AsObject;
  static toObject(includeInstance: boolean, msg: ProposalData): ProposalData.AsObject;
  static serializeBinaryToWriter(message: ProposalData, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ProposalData;
  static deserializeBinaryFromReader(message: ProposalData, reader: jspb.BinaryReader): ProposalData;
}

export namespace ProposalData {
  export type AsObject = {
    block?: common_block_pb.Block.AsObject,
    height: number,
    level: number,
    proposer: Uint8Array | string,
    proposerIdx: number,
    epochId: number,
    justifyQc?: QuorumCert.AsObject,
  }
}

export class ProposalMsg extends jspb.Message {
  getProposalData(): ProposalData | undefined;
  setProposalData(value?: ProposalData): ProposalMsg;
  hasProposalData(): boolean;
  clearProposalData(): ProposalMsg;

  getSyncInfo(): SyncInfo | undefined;
  setSyncInfo(value?: SyncInfo): ProposalMsg;
  hasSyncInfo(): boolean;
  clearSyncInfo(): ProposalMsg;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ProposalMsg.AsObject;
  static toObject(includeInstance: boolean, msg: ProposalMsg): ProposalMsg.AsObject;
  static serializeBinaryToWriter(message: ProposalMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ProposalMsg;
  static deserializeBinaryFromReader(message: ProposalMsg, reader: jspb.BinaryReader): ProposalMsg;
}

export namespace ProposalMsg {
  export type AsObject = {
    proposalData?: ProposalData.AsObject,
    syncInfo?: SyncInfo.AsObject,
  }
}

export class VoteData extends jspb.Message {
  getBlockId(): Uint8Array | string;
  getBlockId_asU8(): Uint8Array;
  getBlockId_asB64(): string;
  setBlockId(value: Uint8Array | string): VoteData;

  getHeight(): number;
  setHeight(value: number): VoteData;

  getLevel(): number;
  setLevel(value: number): VoteData;

  getAuthor(): Uint8Array | string;
  getAuthor_asU8(): Uint8Array;
  getAuthor_asB64(): string;
  setAuthor(value: Uint8Array | string): VoteData;

  getAuthorIdx(): number;
  setAuthorIdx(value: number): VoteData;

  getNewView(): boolean;
  setNewView(value: boolean): VoteData;

  getEpochId(): number;
  setEpochId(value: number): VoteData;

  getSignature(): common_request_pb.EndorsementEntry | undefined;
  setSignature(value?: common_request_pb.EndorsementEntry): VoteData;
  hasSignature(): boolean;
  clearSignature(): VoteData;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): VoteData.AsObject;
  static toObject(includeInstance: boolean, msg: VoteData): VoteData.AsObject;
  static serializeBinaryToWriter(message: VoteData, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): VoteData;
  static deserializeBinaryFromReader(message: VoteData, reader: jspb.BinaryReader): VoteData;
}

export namespace VoteData {
  export type AsObject = {
    blockId: Uint8Array | string,
    height: number,
    level: number,
    author: Uint8Array | string,
    authorIdx: number,
    newView: boolean,
    epochId: number,
    signature?: common_request_pb.EndorsementEntry.AsObject,
  }
}

export class VoteMsg extends jspb.Message {
  getVoteData(): VoteData | undefined;
  setVoteData(value?: VoteData): VoteMsg;
  hasVoteData(): boolean;
  clearVoteData(): VoteMsg;

  getSyncInfo(): SyncInfo | undefined;
  setSyncInfo(value?: SyncInfo): VoteMsg;
  hasSyncInfo(): boolean;
  clearSyncInfo(): VoteMsg;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): VoteMsg.AsObject;
  static toObject(includeInstance: boolean, msg: VoteMsg): VoteMsg.AsObject;
  static serializeBinaryToWriter(message: VoteMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): VoteMsg;
  static deserializeBinaryFromReader(message: VoteMsg, reader: jspb.BinaryReader): VoteMsg;
}

export namespace VoteMsg {
  export type AsObject = {
    voteData?: VoteData.AsObject,
    syncInfo?: SyncInfo.AsObject,
  }
}

export class BlockFetchMsg extends jspb.Message {
  getBlockId(): Uint8Array | string;
  getBlockId_asU8(): Uint8Array;
  getBlockId_asB64(): string;
  setBlockId(value: Uint8Array | string): BlockFetchMsg;

  getHeight(): number;
  setHeight(value: number): BlockFetchMsg;

  getNumBlocks(): number;
  setNumBlocks(value: number): BlockFetchMsg;

  getAuthorIdx(): number;
  setAuthorIdx(value: number): BlockFetchMsg;

  getReqId(): number;
  setReqId(value: number): BlockFetchMsg;

  getCommitBlock(): Uint8Array | string;
  getCommitBlock_asU8(): Uint8Array;
  getCommitBlock_asB64(): string;
  setCommitBlock(value: Uint8Array | string): BlockFetchMsg;

  getLockedBlock(): Uint8Array | string;
  getLockedBlock_asU8(): Uint8Array;
  getLockedBlock_asB64(): string;
  setLockedBlock(value: Uint8Array | string): BlockFetchMsg;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BlockFetchMsg.AsObject;
  static toObject(includeInstance: boolean, msg: BlockFetchMsg): BlockFetchMsg.AsObject;
  static serializeBinaryToWriter(message: BlockFetchMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BlockFetchMsg;
  static deserializeBinaryFromReader(message: BlockFetchMsg, reader: jspb.BinaryReader): BlockFetchMsg;
}

export namespace BlockFetchMsg {
  export type AsObject = {
    blockId: Uint8Array | string,
    height: number,
    numBlocks: number,
    authorIdx: number,
    reqId: number,
    commitBlock: Uint8Array | string,
    lockedBlock: Uint8Array | string,
  }
}

export class BlockPair extends jspb.Message {
  getBlock(): common_block_pb.Block | undefined;
  setBlock(value?: common_block_pb.Block): BlockPair;
  hasBlock(): boolean;
  clearBlock(): BlockPair;

  getQc(): QuorumCert | undefined;
  setQc(value?: QuorumCert): BlockPair;
  hasQc(): boolean;
  clearQc(): BlockPair;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BlockPair.AsObject;
  static toObject(includeInstance: boolean, msg: BlockPair): BlockPair.AsObject;
  static serializeBinaryToWriter(message: BlockPair, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BlockPair;
  static deserializeBinaryFromReader(message: BlockPair, reader: jspb.BinaryReader): BlockPair;
}

export namespace BlockPair {
  export type AsObject = {
    block?: common_block_pb.Block.AsObject,
    qc?: QuorumCert.AsObject,
  }
}

export class BlockFetchRespMsg extends jspb.Message {
  getStatus(): BlockFetchStatus;
  setStatus(value: BlockFetchStatus): BlockFetchRespMsg;

  getBlocksList(): Array<BlockPair>;
  setBlocksList(value: Array<BlockPair>): BlockFetchRespMsg;
  clearBlocksList(): BlockFetchRespMsg;
  addBlocks(value?: BlockPair, index?: number): BlockPair;

  getAuthorIdx(): number;
  setAuthorIdx(value: number): BlockFetchRespMsg;

  getRespId(): number;
  setRespId(value: number): BlockFetchRespMsg;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BlockFetchRespMsg.AsObject;
  static toObject(includeInstance: boolean, msg: BlockFetchRespMsg): BlockFetchRespMsg.AsObject;
  static serializeBinaryToWriter(message: BlockFetchRespMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BlockFetchRespMsg;
  static deserializeBinaryFromReader(message: BlockFetchRespMsg, reader: jspb.BinaryReader): BlockFetchRespMsg;
}

export namespace BlockFetchRespMsg {
  export type AsObject = {
    status: BlockFetchStatus,
    blocksList: Array<BlockPair.AsObject>,
    authorIdx: number,
    respId: number,
  }
}

export class ConsensusPayload extends jspb.Message {
  getType(): MessageType;
  setType(value: MessageType): ConsensusPayload;

  getProposalMsg(): ProposalMsg | undefined;
  setProposalMsg(value?: ProposalMsg): ConsensusPayload;
  hasProposalMsg(): boolean;
  clearProposalMsg(): ConsensusPayload;

  getVoteMsg(): VoteMsg | undefined;
  setVoteMsg(value?: VoteMsg): ConsensusPayload;
  hasVoteMsg(): boolean;
  clearVoteMsg(): ConsensusPayload;

  getBlockFetchMsg(): BlockFetchMsg | undefined;
  setBlockFetchMsg(value?: BlockFetchMsg): ConsensusPayload;
  hasBlockFetchMsg(): boolean;
  clearBlockFetchMsg(): ConsensusPayload;

  getBlockFetchRespMsg(): BlockFetchRespMsg | undefined;
  setBlockFetchRespMsg(value?: BlockFetchRespMsg): ConsensusPayload;
  hasBlockFetchRespMsg(): boolean;
  clearBlockFetchRespMsg(): ConsensusPayload;

  getDataCase(): ConsensusPayload.DataCase;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ConsensusPayload.AsObject;
  static toObject(includeInstance: boolean, msg: ConsensusPayload): ConsensusPayload.AsObject;
  static serializeBinaryToWriter(message: ConsensusPayload, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ConsensusPayload;
  static deserializeBinaryFromReader(message: ConsensusPayload, reader: jspb.BinaryReader): ConsensusPayload;
}

export namespace ConsensusPayload {
  export type AsObject = {
    type: MessageType,
    proposalMsg?: ProposalMsg.AsObject,
    voteMsg?: VoteMsg.AsObject,
    blockFetchMsg?: BlockFetchMsg.AsObject,
    blockFetchRespMsg?: BlockFetchRespMsg.AsObject,
  }

  export enum DataCase {
    DATA_NOT_SET = 0,
    PROPOSAL_MSG = 2,
    VOTE_MSG = 3,
    BLOCK_FETCH_MSG = 4,
    BLOCK_FETCH_RESP_MSG = 5,
  }
}

export class ConsensusMsg extends jspb.Message {
  getPayload(): ConsensusPayload | undefined;
  setPayload(value?: ConsensusPayload): ConsensusMsg;
  hasPayload(): boolean;
  clearPayload(): ConsensusMsg;

  getSignEntry(): common_request_pb.EndorsementEntry | undefined;
  setSignEntry(value?: common_request_pb.EndorsementEntry): ConsensusMsg;
  hasSignEntry(): boolean;
  clearSignEntry(): ConsensusMsg;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): ConsensusMsg.AsObject;
  static toObject(includeInstance: boolean, msg: ConsensusMsg): ConsensusMsg.AsObject;
  static serializeBinaryToWriter(message: ConsensusMsg, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): ConsensusMsg;
  static deserializeBinaryFromReader(message: ConsensusMsg, reader: jspb.BinaryReader): ConsensusMsg;
}

export namespace ConsensusMsg {
  export type AsObject = {
    payload?: ConsensusPayload.AsObject,
    signEntry?: common_request_pb.EndorsementEntry.AsObject,
  }
}

export class BuildProposal extends jspb.Message {
  getHeight(): number;
  setHeight(value: number): BuildProposal;

  getPreHash(): Uint8Array | string;
  getPreHash_asU8(): Uint8Array;
  getPreHash_asB64(): string;
  setPreHash(value: Uint8Array | string): BuildProposal;

  getIsProposer(): boolean;
  setIsProposer(value: boolean): BuildProposal;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): BuildProposal.AsObject;
  static toObject(includeInstance: boolean, msg: BuildProposal): BuildProposal.AsObject;
  static serializeBinaryToWriter(message: BuildProposal, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): BuildProposal;
  static deserializeBinaryFromReader(message: BuildProposal, reader: jspb.BinaryReader): BuildProposal;
}

export namespace BuildProposal {
  export type AsObject = {
    height: number,
    preHash: Uint8Array | string,
    isProposer: boolean,
  }
}

export class WalEntry extends jspb.Message {
  getMsg(): ConsensusMsg | undefined;
  setMsg(value?: ConsensusMsg): WalEntry;
  hasMsg(): boolean;
  clearMsg(): WalEntry;

  getMsgType(): MessageType;
  setMsgType(value: MessageType): WalEntry;

  getLastSnapshotIndex(): number;
  setLastSnapshotIndex(value: number): WalEntry;

  serializeBinary(): Uint8Array;
  toObject(includeInstance?: boolean): WalEntry.AsObject;
  static toObject(includeInstance: boolean, msg: WalEntry): WalEntry.AsObject;
  static serializeBinaryToWriter(message: WalEntry, writer: jspb.BinaryWriter): void;
  static deserializeBinary(bytes: Uint8Array): WalEntry;
  static deserializeBinaryFromReader(message: WalEntry, reader: jspb.BinaryReader): WalEntry;
}

export namespace WalEntry {
  export type AsObject = {
    msg?: ConsensusMsg.AsObject,
    msgType: MessageType,
    lastSnapshotIndex: number,
  }
}

export enum BlockFetchStatus {
  SUCCEEDED = 0,
  NOT_ENOUGH_BLOCKS = 1,
}
export enum ConsStateType {
  NEW_HEIGHT = 0,
  NEW_LEVEL = 1,
  PROPOSE = 2,
  VOTE = 3,
  PACEMAKER = 4,
}
export enum MessageType {
  PROPOSAL_MESSAGE = 0,
  VOTE_MESSAGE = 1,
  BLOCK_FETCH_MESSAGE = 2,
  BLOCK_FETCH_RESP_MESSAGE = 3,
}
