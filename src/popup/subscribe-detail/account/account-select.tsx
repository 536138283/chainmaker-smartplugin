import React from "react";
import { Modal } from "tea-component";

export function AccountSelect(props:{
    visible:boolean;
    onClose:()=>void;
}){
    return <Modal
        onClose={props.onClose}
        visible={props.visible}
        caption="切换账户"
    >   
        <Modal.Body>

        </Modal.Body>
    </Modal>
}