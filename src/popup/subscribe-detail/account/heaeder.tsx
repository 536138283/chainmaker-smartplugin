import React, { useMemo } from "react";
import SvgIcon from "../../../components/svg-icon";
import Color from 'color';

export default function HeaderIcon({
    width=40,
    height=40,
    color='white',
}:{
    width?:number;
    height?:number;
    color?: string;
}){
    const bgColor:string = useMemo(()=>{
        const fillcolor = Color(color);
        return fillcolor.negate();
    },[color])
    return <span style={{
        width,
        height,
        display:'block',
        backgroundColor:bgColor,
        borderRadius:'50%',
        overflow:'hidden',
        textAlign:'center'
    }}><SvgIcon name="account" width={width*0.8} height={width*0.8} fill={color}/></span>
}