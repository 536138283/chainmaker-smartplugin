

import React from 'react';



type NFTType = 'img'|'video'|'audio'
interface NFTImageProps {
    url: string;
    type?: NFTType
    width?: string
}
export function NFTImage({url,type,width}:NFTImageProps){
    return <img src={url} style={{width: width? width:'100%', minHeight:"100px", backgroundColor:"#eee", borderRadius: "4px"}} />
    
}