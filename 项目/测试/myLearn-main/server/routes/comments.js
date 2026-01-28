const express = require('express')
const router = express.Router()
const Comment = require('../models/Comment')
const Work = require('../models/Work')
const User = require('../models/User')
const { adminAuthMiddleware, userAuthMiddleware } = require('../middleware/auth')

// 获取作品的评论列表
router.get('/:workId/comments', async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20 } = req.query
    
    const skip = (parseInt(page) - 1) * parseInt(pageSize)
    const limit = parseInt(pageSize)
    
    const [comments, total] = await Promise.all([
      Comment.find({ workId: req.params.workId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments({ workId: req.params.workId })
    ])
    
    res.json({ data: comments, total })
  } catch (error) {
    next(error)
  }
})

// 发表评论
router.post('/:workId/comments', userAuthMiddleware, async (req, res, next) => {
  try {
    const { content } = req.body
    
    // 检查作品是否存在
    const work = await Work.findById(req.params.workId)
    if (!work) {
      return res.status(404).json({ message: '作品不存在' })
    }

    const user = await User.findById(req.user.id).select('username nickname').lean()
    if (!user) {
      return res.status(401).json({ message: '用户不存在' })
    }
    
    const comment = await Comment.create({
      workId: req.params.workId,
      userId: req.user.id,
      nickname: user.nickname || user.username,
      content
    })
    
    res.status(201).json({ data: comment })
  } catch (error) {
    next(error)
  }
})

// 删除评论（需要管理员权限）
router.delete('/:workId/comments/:commentId', adminAuthMiddleware, async (req, res, next) => {
  try {
    const comment = await Comment.findOneAndDelete({
      _id: req.params.commentId,
      workId: req.params.workId
    })
    
    if (!comment) {
      return res.status(404).json({ message: '评论不存在' })
    }
    
    res.json({ message: '删除成功' })
  } catch (error) {
    next(error)
  }
})

module.exports = router

