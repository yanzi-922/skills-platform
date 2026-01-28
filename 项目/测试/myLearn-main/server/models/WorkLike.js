const mongoose = require('mongoose')

const workLikeSchema = new mongoose.Schema({
  workId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Work',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  }
}, { timestamps: true })

// 同一用户对同一作品只能点赞一次
workLikeSchema.index({ workId: 1, userId: 1 }, { unique: true })

module.exports = mongoose.model('WorkLike', workLikeSchema)


