const fs = require('fs');

function upload(r) {
  let body = JSON.parse(r.requestBody);
  let dest = `/var/www/ssl`;
  fs.writeFileSync(`${dest}/${body.crtFileName}`, body.crtFile);
  fs.writeFileSync(`${dest}/${body.keyFileName}`, body.keyFile);
  r.return(200, {
    crtFileName: body.crtFileName, keyFileName: body.keyFileName
  });
}

export default {upload}

