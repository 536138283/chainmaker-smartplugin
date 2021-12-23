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
  const lines = pem.split('\n');
  let encoded = '';
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().length > 0 && !/-----BEGIN .*-----/.test(lines[i]) && !/-----END .*-----/.test(lines[i])) {
      encoded += lines[i].trim()
    }
  }
  const binaryDerString = window.atob(encoded);
  return str2ab(binaryDerString)
}

function str2ab(str) {
  const buf = new ArrayBuffer(str.length);
  const bufView = new Uint8Array(buf);
  for (let i = 0, strLen = str.length; i < strLen; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
