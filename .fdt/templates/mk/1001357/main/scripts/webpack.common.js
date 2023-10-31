const path = require('path');
const cwd = process.cwd();
const VueLoaderPlugin = require('vue-loader/lib/plugin');
const {getHtmlWebpackPlugins, getEntry} = require('./utils');

const entries = getEntry();

const config = {
    entry: entries,
    resolve: {
        extensions: ['.js', '.vue'],
    },
    optimization: {
        splitChunks: {
            chunks: 'async' // initial(初始块)、async(按需加载块)、all(全部块)
        }
    },
    externals: {
        vue: 'Vue'
    },
    module: {
        rules: [
            {
                test: /\.vue$/,
                include: [path.resolve(cwd, 'src'),path.resolve(cwd, 'static')],
                use: ['vue-loader']
            },
            {
                test: /\.(css|postcss)$/,
                use: ['vue-style-loader', 'css-loader', {
                    loader: 'postcss-loader',
                },]
            },
            {
                test: /\.(js)$/,
                include: [path.resolve(cwd, 'src'),path.resolve(cwd, 'static')],
                use: [{
                    loader: 'babel-loader',
                    options: {
                        presets: [['@babel/preset-env', {targets: {ios: 9, android: 5}}]],
                        plugins: [
                            ["@babel/transform-runtime"]
                        ]
                    }
                }]
            }
        ]
    },
    plugins: [
        new VueLoaderPlugin(),
    ]
};

module.exports = config;
