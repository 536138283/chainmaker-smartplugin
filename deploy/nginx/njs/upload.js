const fs = require('fs');
const crypto = require('crypto');
/**
 * 上传TLS证书/私钥到指定目录，用于gRPCs服务代理
 */
function upload(r) {
  let body = JSON.parse(r.requestBody);
  let dest = `/var/www/ssl`;
  let crtFileName = `${crypto.createHash('md5').update(body.crtFile).digest("hex")}.crt`;
  let keyFileName = `${crypto.createHash('md5').update(body.keyFile).digest('hex')}.key`;
  fs.writeFileSync(`${dest}/${crtFileName}`, body.crtFile);
  fs.writeFileSync(`${dest}/${keyFileName}`, body.keyFile);
  r.return(200, JSON.stringify({
    crtFileName, keyFileName
  }));
}

export default {upload}

