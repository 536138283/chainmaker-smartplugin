# 拉取指定版本的PB文件，生成grpc-web代码

git clone git@git.chainmaker.org.cn:chainmaker/pb.git chainmaker-pb-files
git checkout tags/v2.1.0

src_path=chainmaker-pb-files
out_path=grpc-web

function gen_protoc_js() {
  echo ${out_file}
    protoc \
        --proto_path=${src_path} \
        --js_out=import_style=commonjs,binary:${out_path} $@
}

    function gen_proto_js_all() {
        find ${src_path} -type f -name "*.proto" | while IFS= read -r fname; do
            gen_protoc_js $fname
        done
    }

gen_proto_js_all
