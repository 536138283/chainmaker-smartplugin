/**
 * 胶水文件，抹平nodejs/js差异，使得SDK本身支持WEB使用
 */

function readFileSync(file) {
  return file2ArrayBuffer(file);
}

function file2ArrayBuffer(file) {
  return new Promise(function (resolve) {
    const reader = new FileReader();
    const readFile = function () {
      const buffer = reader.result;
      resolve(buffer);
    };

    reader.addEventListener('load', readFile);
    reader.readAsArrayBuffer(file);
  });
}

const fs = {readFileSync}
module.exports = fs;
