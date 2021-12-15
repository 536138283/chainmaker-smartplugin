/**
 * 胶水文件，抹平nodejs/js差异，使得SDK本身支持WEB使用
 * 同时文本文件读取后，返回文本内容，而node版返回的是buffer
 */

function readFileSync(file) {
  return file2Txt(file);
}

function file2Txt(file) {
  return new Promise(function (resolve) {
    const reader = new FileReader();
    const readFile = function () {
      const buffer = reader.result;
      resolve(buffer);
    };

    reader.addEventListener('load', readFile);
    reader.readAsText(file);
  });
}

const fs = {readFileSync}

export default fs;
