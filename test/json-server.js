const http = require('http');

const json = {
    "auther":"hillman",
    "orgName":"北京美好景象图片有限公司",
    "seriesName":"皮影",
    "seriesDesc":"皮影戏皮影戏皮影戏",
    "seriesUrl":"https://file.wespace.cn/savepath/gl_data_file/2020-12-18/b1/af0d51f03823d6fc33b09a0468e9229a5e1605dd26063263abd0a6ec382d89af.jpg",
    "seriesHash":"WSPtWMYHC5M"
  }
http.createServer(function (req, res){
    res.setHeader("Content-Type", "application/json")
    res.write(JSON.stringify(json))
    res.end()
}).listen(8888)