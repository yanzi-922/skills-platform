const express = require('express')
const router = express.Router()

const User = require('../models/User')
const Work = require('../models/Work')
const { userAuthMiddleware, optionalAuth } = require('../middleware/auth')

// 获取用户公开信息
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('username nickname following createdAt').lean()
    if (!user) return res.status(404).json({ message: '用户不存在' })

    // 是否已关注
    let followed = false
    if (req.user) {
      const me = await User.findById(req.user.id).select('following').lean()
      followed = !!(me?.following || []).find(uid => String(uid) === String(req.params.id))
    }

    res.json({
      data: {
        id: user._id,
        username: user.username,
        nickname: user.nickname || user.username,
        followingCount: Array.isArray(user.following) ? user.following.length : 0,
        followed,
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    next(error)
  }
})

// 关注/取消关注
router.post('/:id/follow', userAuthMiddleware, async (req, res, next) => {
  try {
    const targetId = String(req.params.id)
    if (String(req.user.id) === targetId) {
      return res.status(400).json({ message: '不能关注自己' })
    }

    const me = await User.findById(req.user.id).select('following').lean()
    if (!me) return res.status(401).json({ message: '用户不存在' })

    const following = Array.isArray(me.following) ? me.following.map(String) : []
    const has = following.includes(targetId)

    if (has) {
      await User.updateOne({ _id: req.user.id }, { $pull: { following: req.params.id } })
      return res.json({ data: { followed: false } })
    }

    const target = await User.findById(req.params.id).lean()
    if (!target) return res.status(404).json({ message: '被关注用户不存在' })

    await User.updateOne({ _id: req.user.id }, { $addToSet: { following: req.params.id } })
    res.json({ data: { followed: true } })
  } catch (error) {
    next(error)
  }
})

// 我的收藏列表
router.get('/me/favorites/list', userAuthMiddleware, async (req, res, next) => {
  try {
    const me = await User.findById(req.user.id).select('favorites').lean()
    if (!me) return res.status(401).json({ message: '用户不存在' })
    const ids = me.favorites || []
    const list = await Work.find({ _id: { $in: ids } }).sort({ createdAt: -1 }).lean()
    res.json({ data: { list } })
  } catch (error) {
    next(error)
  }
})

module.exports = router


