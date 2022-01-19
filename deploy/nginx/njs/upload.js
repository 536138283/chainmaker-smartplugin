const fs = require('fs');
const crypto = require('crypto');
const dest = `/var/www/ssl`;

/**
 * 上传TLS证书/私钥到指定目录，用于gRPCs服务代理
 */
function main(r) {
  if (r.method === 'DELETE') {
    deleteUpload(r);
  }
  if (r.method === 'POST') {
    upload(r);
  }
}

function upload(r) {
  let body = JSON.parse(r.requestBody);
  let crtFileName = `${crypto.createHash('md5').update(body.crtFile).digest("hex")}.crt`;
  let keyFileName = `${crypto.createHash('md5').update(body.keyFile).digest('hex')}.key`;
  let nodeCrtFileName = `${crypto.createHash('md5').update(body.nodeCrtFile).digest("hex")}.crt`;
  fs.writeFileSync(`${dest}/${crtFileName}`, body.crtFile);
  fs.writeFileSync(`${dest}/${keyFileName}`, body.keyFile);
  fs.writeFileSync(`${dest}/${nodeCrtFileName}`, body.nodeCrtFile);
  r.return(200, JSON.stringify({
    crtFileName, keyFileName, nodeCrtFileName
  }));
}

function deleteUpload(r) {
  let body = JSON.parse(r.requestBody);
  fs.unlinkSync(`${dest}/${body.crtFileName}`);
  fs.unlinkSync(`${dest}/${body.keyFileName}`);
  fs.unlinkSync(`${dest}/${body.nodeCrtFileName}`);
  r.return(200);
}

export default {resolve: main}

