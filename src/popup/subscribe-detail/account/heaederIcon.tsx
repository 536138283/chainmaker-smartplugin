import React, { useMemo } from "react";
import SvgIcon from "../../../components/svg-icon";
import Color from 'color';

export default function HeaderIcon({
    width=40,
    height=40,
    color='white',
    classN,
    onClick,
    style={},
}:{
    width?:number;
    height?:number;
    color?: string;
    classN?: string;
    onClick?:()=>void;
    style?:React.CSSProperties;
}){
    const bgColor:string = useMemo(()=>{
        const fillcolor = Color(color);
        return Color.rgb(fillcolor.rgb().array().map(numb=>{
            const newnumb = numb+128;
            return newnumb>255?newnumb-255:newnumb;
        })).hex();
    },[color])
    return <span className={classN} onClick={onClick} style={{
        ...style,
        width,
        height,
        display:'block',
        backgroundColor:bgColor,
        borderRadius:'50%',
        overflow:'hidden',
        textAlign:'center'
    }}><SvgIcon name="account" width={width*0.8} height={width*0.8} fill={color}/></span>
}