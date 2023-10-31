const path = require('path');
const cwd = process.cwd();
const merge = require('webpack-merge');
const {
    CleanWebpackPlugin
} = require('clean-webpack-plugin');
const createVariants = require('parallel-webpack').createVariants;
const common = require('./webpack.common.js');
const {
    getHtmlWebpackPlugins
} = require('./utils');

const jsCov = require('@fes/js-code-coverage/webpack.linecodecov') //webpack.linecodecov的相对路径！！！！

const {
    bid,
    cdnDomain,
    testCdnDomain
} = require(path.resolve(cwd, '../', '.cdn-domains.js'));
const Visualizer = require('webpack-visualizer-plugin');

const baseOptions = {
    path: {
        test: path.resolve(cwd, '../','target/test'),
        prod: path.resolve(cwd, '../','target/prod'),
        local: path.resolve(cwd, '../','target/local')
    },
};

const variants = {
    target: ['test', 'prod', 'local']
};

function getPublicPath(target) {
    return target === 'local' ? '' : `https://${target === 'test' ? testCdnDomain : cdnDomain}/`;
}

function createConfig(options) {

    let configArr = [common, {
        mode: 'production',
        output: {
            path: options.path[options.target],
            pathinfo: false,
            filename: `static/[name].[contenthash:8].js?_bid=${bid}`,
            publicPath: getPublicPath(options.target)

        },
        module: {
            rules: [{
                test: /\.(png|jpe?g|gif)$/,
                include: path.resolve(cwd, 'src/assets'),

                use: [{
                    loader: 'file-loader',
                    options: {
                        name: `static/img/[name].[hash:8].[ext]?_bid=${bid}`
                    }
                }]
            }, ]
        },
        plugins: [
            ...getHtmlWebpackPlugins(common.entry),
            new CleanWebpackPlugin(),
            // new Visualizer({
            //     filename: './statistics.html'
            // })
        ]
    }];
    if (options.target == "test") {
        configArr.push(jsCov);
    }
    return merge(configArr);
}

module.exports = createVariants(baseOptions, variants, createConfig);