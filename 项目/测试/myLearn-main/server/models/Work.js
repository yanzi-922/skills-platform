const mongoose = require('mongoose')

const workSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    index: true
  },
  title: {
    type: String,
    required: [true, '作品标题不能为空'],
    trim: true,
    maxlength: [100, '标题不能超过100个字符']
  },
  description: {
    type: String,
    required: [true, '作品描述不能为空'],
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  tags: [{
    type: String,
    trim: true
  }],
  coverImage: {
    type: String,
    default: ''
  },
  // 作品文件（md/pdf/zip）
  files: [{
    url: { type: String, required: true },
    name: { type: String, default: '' },
    mimetype: { type: String, default: '' },
    size: { type: Number, default: 0 }
  }],
  likes: {
    type: Number,
    default: 0
  },
  downloads: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
})

// 创建索引
workSchema.index({ title: 'text', description: 'text', tags: 'text' })
workSchema.index({ category: 1 })
workSchema.index({ createdAt: -1 })
workSchema.index({ downloads: -1 })
workSchema.index({ ownerId: 1, createdAt: -1 })

module.exports = mongoose.model('Work', workSchema)

