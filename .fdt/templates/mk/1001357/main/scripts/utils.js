const glob = require("glob");
const HtmlWebpackPlugin = require('html-webpack-plugin');

/*
*  读取src目录所有page入口
* */
function getEntry() {
    const entries={};
    glob.sync('./src/pages/*/index.js')
        .forEach(function (name) {
            const reg = /(?<=\/pages\/)\S+(?=\/index.js)/
            entries[reg.exec(name)[0]] = name;
        });
    return entries;
}

function getHtmlWebpackPlugins(entries) {
    const plugins = [];
    Object.keys(entries).forEach((key => {
        plugins.push(
            new HtmlWebpackPlugin({
                filename: `${key}.html`,
                chunks: [key],
                template: './src/template/index.html'
            }),
        )
    }))
    return plugins;
}

module.exports.getEntry=getEntry;
module.exports.getHtmlWebpackPlugins=getHtmlWebpackPlugins;