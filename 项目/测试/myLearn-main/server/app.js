require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const mongoose = require('mongoose')
const config = require('./config')

// 导入路由
const worksRouter = require('./routes/works')
const categoriesRouter = require('./routes/categories')
const commentsRouter = require('./routes/comments')
const uploadRouter = require('./routes/upload')
const adminRouter = require('./routes/admin')
const authRouter = require('./routes/auth')
const usersRouter = require('./routes/users')

// 导入初始化脚本
const { initAdmin, initCategories } = require('./utils/init')

const app = express()
const PORT = config.port

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// API 路由
app.use('/api/works', worksRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/works', commentsRouter) // 评论路由挂载在 works 下
app.use('/api/upload', uploadRouter)
app.use('/api/admin', adminRouter)
app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 404 处理
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' })
})

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(err.status || 500).json({
    message: err.message || '服务器内部错误',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
})

// 连接数据库并启动服务器
mongoose.connect(config.mongodbUri)
  .then(async () => {
    console.log('✅ MongoDB 连接成功')
    
    // 初始化管理员账户
    await initAdmin()
    await initCategories()
    
    app.listen(PORT, () => {
      console.log(`🚀 服务器运行在 http://localhost:${PORT}`)
    })
  })
  .catch(err => {
    console.error('❌ MongoDB 连接失败:', err)
    process.exit(1)
  })

module.exports = app

