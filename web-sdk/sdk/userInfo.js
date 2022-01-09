/*
 Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
   SPDX-License-Identifier: Apache-2.0
 */

import {AUTH_TYPE} from "../utils/constValue";
import {loadPublicKeyFromPrivateKey} from "../glue";

export default class UserInfo {
  constructor(orgID, userSignKeyPath, userSignCertPath, authType) {
    if (typeof (orgID) !== 'string') throw new Error(`[orgID] must be a string: ${orgID}`);
    // if (typeof (userSignKeyPath) !== 'string') throw new Error(`[userSignKeyPath] must be a string: ${userSignKeyPath}`);
    // if (typeof (userSignCertPath) !== 'string') throw new Error(`[userSignCertPath] must be a string: ${userSignCertPath}`);
    const userSignKeyBytes = userSignKeyPath; // key object
    const userSignCertBytes = userSignCertPath; // buffer
    this.orgID = orgID;
    this.userSignCertBytes = userSignCertBytes;
    this.userSignKeyBytes = userSignKeyBytes;
    this.isFullCert = true;
    this.tmpUserSignCertBytes = '';
    this.certHash = null;
    this.authType = authType;
    if (authType === AUTH_TYPE.PermissionedWithKey || authType === AUTH_TYPE.Public) {
      this.authType = authType;
      this.pkByte = loadPublicKeyFromPrivateKey(userSignKeyPath);
    }
  }
}
