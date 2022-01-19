import React, { useCallback, useEffect, useRef } from 'react';
import { ConfirmModal, DetailPage } from '../utils/common';
import { Button, Form, Input } from 'tea-component';
import { Controller, useForm } from 'react-hook-form';
import formUtils, { getHostName, Validator } from '../utils/form-utils';
import { Setting } from '../utils/interface';
import storageUtils, { initSettingValues } from '../utils/storage';
import { InputNumber, message } from 'tea-component/es';
import { useNavigate } from 'react-router-dom';

function AboutPage(props: {}) {
  return <DetailPage title={'关于我们'} backUrl={'/signature'}>
    <h3>
      长安链介绍
    </h3>
    <div>
      “长安链·ChainMaker”具备自主可控、灵活装 配、软硬一体、开源开放的突出特点，由北京 微芯研究院、清华大学、北京航空航天大学、 腾讯、百度和京东等知名高校、企业共同研 发。取名“长安链”，喻意“长治久安、再创辉
      煌、链接世界”。
    </div>
    <h3>
      SmartPlugin介绍
    </h3>
    <div>
      ChainMaker SmartPlugin由长安链官方团队 研发，使得用户在使用Web应用时可直接通过 SmartPlugin与长安链进行交互。
    </div>
    <h3>
      长安链官网
    </h3>
    <div>
      <a href={'https://www.chainmaker.org.cn'}>
        https://www.chainmaker.org.cn
      </a>
    </div>
  </DetailPage>;
}

export default AboutPage;


