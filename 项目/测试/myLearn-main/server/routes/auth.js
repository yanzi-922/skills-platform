const express = require('express')
const jwt = require('jsonwebtoken')
const router = express.Router()

const config = require('../config')
const User = require('../models/User')
const { userAuthMiddleware } = require('../middleware/auth')

function signUserToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, role: 'user' },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  )
}

// 注册
router.post('/register', async (req, res, next) => {
  try {
    const { username, password, nickname } = req.body || {}

    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' })
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: '密码至少6位' })
    }

    const exists = await User.findOne({ username: String(username).trim() })
    if (exists) {
      return res.status(400).json({ message: '用户名已存在' })
    }

    const user = await User.create({
      username: String(username).trim(),
      password: String(password),
      nickname: nickname ? String(nickname).trim() : ''
    })

    const token = signUserToken(user)

    res.status(201).json({
      data: {
        token,
        user: {
          id: user._id,
          username: user.username,
          nickname: user.nickname || user.username,
          role: 'user'
        }
      }
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: '用户名已存在' })
    }
    next(error)
  }
})

// 登录
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {}
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' })
    }

    const user = await User.findOne({ username: String(username).trim() })
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' })
    }

    const ok = await user.comparePassword(String(password))
    if (!ok) {
      return res.status(401).json({ message: '用户名或密码错误' })
    }

    const token = signUserToken(user)
    res.json({
      data: {
        token,
        user: {
          id: user._id,
          username: user.username,
          nickname: user.nickname || user.username,
          role: 'user'
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

// 当前用户
router.get('/me', userAuthMiddleware, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password').lean()
    if (!user) return res.status(401).json({ message: '用户不存在' })
    res.json({
      data: {
        id: user._id,
        username: user.username,
        nickname: user.nickname || user.username,
        role: 'user',
        favoritesCount: Array.isArray(user.favorites) ? user.favorites.length : 0,
        followingCount: Array.isArray(user.following) ? user.following.length : 0
      }
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router


