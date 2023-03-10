const app = require("multi-crypto-js").Sm2Sm4;
const {KJUR, KEYUTIL, RSAKey} = require('jsrsasign');
const {sm2, sm3} = require('sm-crypto')
const SHORT_TEXT = "asdasdasdsadd"

const prvKeyHex
=
"1f39222dabf531e2ebc07f28f8b1261b687673a9073c480194daa29c831f3b87"

// 30770201010420 1F39222DABF531E2EBC07F28F8B1261B687673A9073C480194DAA29C831F3B87 A00A06082A8648CE3D030107A144034200 04A68F385C133097A5C0E8CF61657AFE07803EF46B10BE7472F23321DC4EDD8A2FEA0BE4CF00CBB6F25FB66E981EBDA283F6670BE7B29B5AFA5A1121A927D7FE83

const pubKeyHex
=
"04a68f385c133097a5c0e8cf61657afe07803ef46b10be7472f23321dc4edd8a2fea0be4cf00cbb6f25fb66e981ebda283f6670be7b29b5afa5a1121a927d7fe83"



const priKeyChain1 = `
-----BEGIN EC PRIVATE KEY-----
MHcCAQEEIMzJQVaEz+e0hDeaNivGV+BH+DuuXOsfhFSclpcXqXkCoAoGCCqGSM49
AwEHoUQDQgAEb7dBZswc3RuzCd+LJRu5JRvLbQQwVikgt2z+0vPeB5anyoHoqdmK
ArpzlyVPibXlR+QBQ8aWB8nKdfi9uqq42w==
-----END EC PRIVATE KEY-----
`
const pubKeyChain1 = `
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEb7dBZswc3RuzCd+LJRu5JRvLbQQw
Vikgt2z+0vPeB5anyoHoqdmKArpzlyVPibXlR+QBQ8aWB8nKdfi9uqq42w==
-----END PUBLIC KEY-----
`
console.log("KEYUTIL.getKey: ",KEYUTIL.getKey(priKeyChain1))
const priKeyChain1Hex = 'ccc9415684cfe7b484379a362bc657e047f83bae5ceb1f84549c969717a97902'
const pubKeyChain1Hex = '046fb74166cc1cdd1bb309df8b251bb9251bcb6d0430562920b76cfed2f3de0796a7ca81e8a9d98a02ba7397254f89b5e547e40143c69607c9ca75f8bdbaaab8db'




let keypair = sm2.generateKeyPairHex()

publicKey = keypair.publicKey // 公钥
privateKey = keypair.privateKey // 私钥
console.log("sm-crypto privateKey publicKey", keypair.privateKey,keypair.publicKey)

let sigValueHex = sm2.doSignature(SHORT_TEXT, prvKeyHex) // 签名
let verifyResult = sm2.doVerifySignature(SHORT_TEXT, sigValueHex, pubKeyHex) // 验签结果

console.log("sm-crypto sigValueHex verifyResult",sigValueHex,verifyResult)

const preKeyStr = `-----BEGIN EC PRIVATE KEY-----
MHcCAQEEIB85Ii2r9THi68B/KPixJhtodnOpBzxIAZTaopyDHzuHoAoGCCqGSM49
AwEHoUQDQgAEpo84XBMwl6XA6M9hZXr+B4A+9GsQvnRy8jMh3E7dii/qC+TPAMu2
8l+2bpgevaKD9mcL57KbWvpaESGpJ9f+gw==
-----END EC PRIVATE KEY-----`

const pubKeyStr = `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEpo84XBMwl6XA6M9hZXr+B4A+9GsQ
vnRy8jMh3E7dii/qC+TPAMu28l+2bpgevaKD9mcL57KbWvpaESGpJ9f+gw==
-----END PUBLIC KEY-----`


// console.log(KEYUTIL.getKey(preKeyStr),KEYUTIL.getKey(pubKeyStr))
function base64ToHex(base64Key) {
    const binaryKey = atob(base64Key);
    // 将二进制格式私钥转换为 Hex 格式
    // let hexKey = '';
    // for (let i = 0; i < binaryKey.length; i++) {
    //     const hexChar = binaryKey.charCodeAt(i).toString(16).padStart(2, '0');
    //     hexKey += hexChar;
    // }
    // return hexKey
    return Array.from(new Uint8Array(binaryKey))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
    
}


//                     MHcCAQEEI MzJQVaEz+e0hDeaNivGV+BH+DuuXOsfhFSclpcXqXkCo AoGCCqGSM49AwEHoUQDQgAE b7dBZswc3RuzCd+LJRu5JRvLbQQwVikgt2z+0vPeB5anyoHoqdmKArpzlyVPibXlR+QBQ8aWB8nKdfi9uqq42w==
const preKeyContent = 'B85Ii2r9THi68B/KPixJhtodnOpBzxIAZTaopyDHzuHo'
// const preKeyContent = 'MHcCAQEEIB85Ii2r9THi68B/KPixJhtodnOpBzxIAZTaopyDHzuHoAoGCCqGSM49AwEHoUQDQg AE po84XBMwl6XA6M9hZXr+B4A+9GsQvnRy8jMh3E7dii/qC+TPAMu28l+2bpgevaKD9mcL57KbWvpaESGpJ9f+gw=='
//const preKeyContent = 'MHcCAQEEIB85Ii2r9THi68B/KPixJhtodnOpBzxIAZTaopyDHzuHoAoGCCqGSM49AwEHoUQDQgAE'


// const pubKeyContent = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE po84XBMwl6XA6M9hZXr+B4A+9GsQvnRy8jMh3E7dii/qC+TPAMu28l+2bpgevaKD9mcL57KbWvpaESGpJ9f+gw=='
 const pubKeyContent = 'AEpo84XBMwl6XA6M9hZXr+B4A+9GsQvnRy8jMh3E7dii/qC+TPAMu28l+2bpgevaKD9mcL57KbWvpaESGpJ9f+gw'
//     pubKeyContent = MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE b7dBZswc3RuzCd+LJRu5JRvLbQQwVikgt2z+0vPeB5anyoHoqdmKArpzlyVPibXlR+QBQ8aWB8nKdfi9uqq42w==
console.log(base64ToHex(preKeyContent),base64ToHex(pubKeyContent))

const pemRegex = /-----BEGIN [^-]+-----([^-]+)-----END [^-]+-----/;
//keyContent.replace(pemRegex, '$1')
let keyPair1 = app.generateKeyPair(app.FORMAT_BASE64);
console.log("privateKey base64: " + keyPair1.privateKey);
console.log("publicKey base64: " + keyPair1.publicKey);
console.log("algorithm base64: " + keyPair1.algorithm);

// console.log(KEYUTIL.getKey(keyPair1.privateKey),KEYUTIL.getKey(keyPair1.publicKey))
// let keyPair2 = app.generateKeyPair(app.FORMAT_HEX);
// console.log("privateKey hex: " + keyPair2.privateKey);
// console.log("publicKey hex: " + keyPair2.publicKey);
// console.log("algorithm hex: " + keyPair2.algorithm);


let signature1 = app.signByPrivateKey(SHORT_TEXT, keyPair1.privateKey, app.FORMAT_BASE64);
console.log("keyPair1  1: " + signature1);

let signature2 = app.signByPrivateKey(SHORT_TEXT, priKeyChain1Hex, app.FORMAT_HEX);
console.log("signature 2: " + signature2);

const verifySignatureHex1 = app.verifySignByPublicKey(SHORT_TEXT, signature1, keyPair1.publicKey, app.FORMAT_BASE64);
console.log("verifySignature keyPair1: ", verifySignatureHex1)

const verifySignatureHex2 = app.verifySignByPublicKey(SHORT_TEXT, signature2, pubKeyChain1Hex, app.FORMAT_HEX);
console.log("verifySignature signature 2: ", verifySignatureHex2)




// const {sm2, sm3} = require('sm-crypto')

// const keypair = sm2.generateKeyPair();

// // 待签名数据
// const message = 'hello, world!';

// // 计算消息摘要
// const hash = sm3(message);

// // 对消息摘要进行签名
// const signature = sm2.doSignature(hash, keypair.privateKey);

// console.log('公钥:', keypair.publicKey);
// console.log('私钥:', keypair.privateKey);
// console.log('消息:', message);
// console.log('摘要:', hash);
// console.log('签名:', signature);