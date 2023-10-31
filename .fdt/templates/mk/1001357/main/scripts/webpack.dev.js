const path = require('path');
const fs = require('fs');
const proxyConfig = require('../devServer/proxy');
const cwd = process.cwd();
const NODE_ENV = process.env.NODE_ENV;
const apiMocker = require('mocker-api');
const merge = require('webpack-merge');
const {CleanWebpackPlugin} = require('clean-webpack-plugin');
const common = require('./webpack.common.js');
const {getHtmlWebpackPlugins} = require('./utils');


module.exports = merge(common, {
    mode: 'development',
    output: {
        path: path.resolve(cwd, 'dist'),
        pathinfo: false,
        filename: 'static/[name].[hash:8].js',
    },
    module:{
        rules:[ {
            test: /\.(png|jpe?g|gif)$/,
            include: path.resolve(cwd, 'src/assets'),

            use: [{
                loader: 'file-loader',
                options: {
                    name: `static/img/[name].[hash:8].[ext]?_bid=0`
                }
            }]
        },]
    },
    devtool: 'source-map',
    stats: 'errors-only',
    devServer: {
        host: '0.0.0.0',
        hotOnly: true,
        disableHostCheck: true,
        port: 3090,
        // quiet: true,
        // https: {
        //     key: fs.readFileSync(path.resolve(cwd, 'scripts/ssl/private.pem')),
        //     cert: fs.readFileSync(path.resolve(cwd, 'scripts/ssl/cert.crt')),
        //     ca: fs.readFileSync(path.resolve(cwd, 'scripts/ssl/csr.pem')),
        // },
        proxy: proxyConfig,
        // proxy:{
        //     '/v2': 'http://m.immomo.com'
        //
        // },

        before(app) {
            if(process.env.USE_MOCKER==='true'){
                apiMocker(app, path.resolve(path.resolve(cwd, './mocker/index.js')), {
                    changeHost: true,
                })
            }

        },
    },
    plugins: [
        ...getHtmlWebpackPlugins(common.entry),
        new CleanWebpackPlugin(),
    ]
});
