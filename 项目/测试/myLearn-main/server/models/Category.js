const mongoose = require('mongoose')

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '分类名称不能为空'],
    trim: true,
    unique: true,
    maxlength: [20, '分类名称不能超过20个字符']
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
})

// 按 order 排序
categorySchema.index({ order: 1 })

module.exports = mongoose.model('Category', categorySchema)

