/*
 *
 *  Copyright (C) THL A29 Limited, a Tencent company. All rights reserved.
 *  SPDX-License-Identifier: Apache-2.0
 *
 */
import { ControllerFieldState } from 'react-hook-form';
import { FormControlProps } from 'tea-component/lib/form/FormControl';

function getStatus({
  fieldState,
  isSubmitted,
  isValidating,
}: {
  fieldState: ControllerFieldState;
  isSubmitted: boolean;
  isValidating: boolean;
}): FormControlProps['status'] {
  if (isValidating) {
    return 'validating';
  }
  if (!fieldState.isDirty && !isSubmitted) {
    return undefined;
  }
  return fieldState.invalid ? 'error' : 'success';
}

export class Validator {
  static validateName(name: string): string | undefined {
    if (!name || !name.length) {
      return '请输入姓名';
    }
    if (name.length > 10) {
      return '超过长度不允许输入';
    }
    const expEN = /^[A-Za-z]{1,10}$/;
    const expZH = /^[\u4e00-\u9fa5]{1,10}$/;
    if (expEN.test(name) || expZH.test(name)) {
      return undefined;
    }
    return '请输入纯字母或汉字';
  }
}

export default {
  getStatus,
};
