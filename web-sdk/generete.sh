# 拉取指定版本的PB文件，生成grpc-web代码

git clone git@git.chainmaker.org.cn:chainmaker/pb.git chainmaker-pb-files
git checkout tags/v2.1.0

# 只读文件夹
src_path=chainmaker-pb-files
# 只读文件夹
out_path=grpc-web

import_style=import_style=commonjs,binary:
grpc_if=${src_path}/api/rpc_node.proto

# 根据proto文件生成JS/TS
function gen_protoc_js() {
    protoc \
        --proto_path=${src_path} \
        --js_out=${import_style}${out_path} $@
}

function gen_proto_js_all() {
        find ${src_path} -type f -name "*.proto" | while IFS= read -r fname; do
            gen_protoc_js $fname
        done
}

# 生成PD生成rpc client
function gen_grpc_js() {
    ../node_modules/.bin/grpc_tools_node_protoc \
        -I=${src_path} \
        --js_out=${import_style}${out_path} \
        --grpc_out=generate_package_definition:${out_path} \
        ${grpc_if}
}
rm -rf $out_path?
rm -rf $src_path?
mkdir $out_path
gen_proto_js_all
gen_grpc_js
