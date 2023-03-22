
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Copy, Dropdown, Form, Input, List, message, Modal, Select, StyledProps } from 'tea-component';

import "./text-info.less"
export interface TextInfoItem extends StyledProps {
    label?: React.ReactNode;
    value:string|number;
    theme?:string
    copyable?: boolean
    href?: string;
}
export interface TextInfoProps extends StyledProps{
    sourceData:  TextInfoItem[],
    dense?: boolean
    lableBold?: boolean
}
export function TextInfo ({sourceData, lableBold, className, dense, ...props}:TextInfoProps) {

    return <div className={`text-info-list ${lableBold?"text-info-dense":""} ${className||''}`} {...props}>
        {
            sourceData.map((ele,index)=>{
                const {value, label, copyable, className="", style, href} = ele;
                return <div key={index} className={"text-info-item "+className} style={style}>
                    <div  className="text-info-label txs-h3" style={{fontWeight:lableBold?"bold":'normal'}}>{label}</div>
                    <div  className="text-info-value">
                        {href ? <a className='text-blue' href={href} target="_blank">{ value }</a> : <span>{value}</span>}{" "}
                        {copyable && value && <Copy text={String(value)} />}
                    </div>
                </div>
            })
        }
    </div>
  }
  