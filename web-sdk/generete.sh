# 拉取指定版本的PB文件，生成grpc-web代码

git clone git@git.chainmaker.org.cn:chainmaker/pb.git chainmaker-pb-files
git checkout tags/v2.0.0

src_path=chainmaker-pb-files
out_path=grpc-web

# 根据proto文件生成JS/TS
function gen_protoc_js() {
    protoc \
        --proto_path=${src_path} \
        --js_out=import_style=commonjs,binary:${out_path} $@
}

    function gen_proto_js_all() {
        find ${src_path} -type f -name "*.proto" | while IFS= read -r fname; do
            gen_protoc_js $fname
        done
    }
mkdir $out_path
gen_proto_js_all
