const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')
const config = require('../config')
const { authMiddleware } = require('../middleware/auth')

function getExt(filename) {
  return String(path.extname(filename || '') || '').toLowerCase()
}

// 确保上传目录存在
const uploadDir = path.join(__dirname, '..', config.upload.dir)
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// 配置 multer 存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // 根据文件类型创建子目录
    let subDir = 'others'
    if (file.mimetype.startsWith('image/')) {
      subDir = 'images'
    } else if (file.mimetype.startsWith('video/')) {
      subDir = 'videos'
    } else {
      subDir = 'files'
    }
    
    const destDir = path.join(uploadDir, subDir)
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true })
    }
    
    cb(null, destDir)
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名
    const ext = path.extname(file.originalname)
    const filename = `${uuidv4()}${ext}`
    cb(null, filename)
  }
})

// 文件过滤器
const fileFilter = (req, file, cb) => {
  // 允许的文件类型
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    // 文件：pdf/zip/md
    'application/pdf',
    'application/zip',
    'application/x-zip-compressed',
    'text/markdown',
    'text/plain'
  ]

  const ext = getExt(file.originalname)
  const allowedExt = ['.pdf', '.zip', '.md']

  // 图片/视频按 mime 放行；文件按 mime+后缀双重放行（避免 text/plain 的误判）
  const isMedia = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')
  if (isMedia && allowedMimeTypes.includes(file.mimetype)) return cb(null, true)

  if (allowedExt.includes(ext)) {
    // md 常见 mime 可能是 text/plain
    if (allowedMimeTypes.includes(file.mimetype)) return cb(null, true)
    // 有些环境会给 application/octet-stream，这里谨慎：只对允许后缀放行
    if (file.mimetype === 'application/octet-stream') return cb(null, true)
  }

  cb(new Error('不支持的文件类型'), false)
}

// 创建 multer 实例
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize
  }
})

// 单文件上传接口
router.post('/', authMiddleware, upload.single('file'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请选择要上传的文件' })
    }
    
    // 构建文件访问 URL
    const relativePath = path.relative(uploadDir, req.file.path)
    const fileUrl = `/uploads/${relativePath.replace(/\\/g, '/')}`
    
    res.json({
      data: {
        url: fileUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      }
    })
  } catch (error) {
    next(error)
  }
})

// 多文件上传接口
router.post('/multiple', authMiddleware, upload.array('files', 10), (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: '请选择要上传的文件' })
    }
    
    const results = req.files.map(file => {
      const relativePath = path.relative(uploadDir, file.path)
      return {
        url: `/uploads/${relativePath.replace(/\\/g, '/')}`,
        filename: file.filename,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size
      }
    })
    
    res.json({ data: results })
  } catch (error) {
    next(error)
  }
})

// 错误处理
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: '文件大小超过限制' })
    }
    return res.status(400).json({ message: error.message })
  }
  next(error)
})

module.exports = router

