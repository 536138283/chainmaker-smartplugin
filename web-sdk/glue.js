/**
 * 胶水文件，抹平nodejs/js差异，使得SDK本身支持WEB使用
 * 同时文本文件读取后，返回文本内容，而node版返回的是buffer
 */

export function file2Txt(file) {
  return new Promise(function (resolve) {
    const reader = new FileReader();
    const readFile = function () {
      resolve(reader.result);
    };

    reader.addEventListener('load', readFile);
    reader.readAsText(file);
  });
}


export function file2Uint8Array(file) {
  return new Promise(function (resolve) {
    const reader = new FileReader();
    const readFile = function () {
      resolve(new Uint8Array(reader.result));
    };

    reader.addEventListener('load', readFile);
    reader.readAsArrayBuffer(file);
  });
}

export function convertPemToBinary(pem) {
  const encoded = pem.replace(/\n?-----.+KEY-----\n?/g, '');
  return str2ab(encoded)
}

export function convertPemToBase64(pem) {
  return pem.replace(/\n?-----.+KEY-----\n?/g, '')
}

function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}


export function str2Binary(str) {
  return new TextEncoder().encode(str)
}

export function arrayBufferToUint8Array(arrayBuffer) {
  return new Uint8Array(arrayBuffer);
}
