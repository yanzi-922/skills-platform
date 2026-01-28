const mongoose = require('mongoose')

const commentSchema = new mongoose.Schema({
  workId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Work',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  nickname: {
    type: String,
    trim: true,
    default: '',
    maxlength: [20, '昵称不能超过20个字符']
  },
  content: {
    type: String,
    required: [true, '评论内容不能为空'],
    trim: true,
    maxlength: [500, '评论内容不能超过500个字符']
  }
}, {
  timestamps: true
})

// 创建索引
commentSchema.index({ workId: 1, createdAt: -1 })

module.exports = mongoose.model('Comment', commentSchema)

