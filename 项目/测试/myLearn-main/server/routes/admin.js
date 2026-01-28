const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const Admin = require('../models/Admin')
const config = require('../config')
const { adminAuthMiddleware } = require('../middleware/auth')

// 管理员登录
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body
    
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' })
    }
    
    // 查找管理员
    const admin = await Admin.findOne({ username })
    if (!admin) {
      return res.status(401).json({ message: '用户名或密码错误' })
    }
    
    // 验证密码
    const isMatch = await admin.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ message: '用户名或密码错误' })
    }
    
    // 生成 JWT
    const token = jwt.sign(
      { id: admin._id, username: admin.username, role: 'admin' },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    )
    
    res.json({
      data: {
        token,
        adminInfo: {
          id: admin._id,
          username: admin.username
        }
      }
    })
  } catch (error) {
    next(error)
  }
})

// 验证 Token
router.get('/check', adminAuthMiddleware, async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.admin.id).select('-password')
    
    if (!admin) {
      return res.status(401).json({ message: '管理员不存在' })
    }
    
    res.json({
      data: {
        id: admin._id,
        username: admin.username
      }
    })
  } catch (error) {
    next(error)
  }
})

// 修改密码
router.put('/password', adminAuthMiddleware, async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body
    
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: '原密码和新密码不能为空' })
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ message: '新密码至少6位' })
    }
    
    const admin = await Admin.findById(req.admin.id)
    
    // 验证原密码
    const isMatch = await admin.comparePassword(oldPassword)
    if (!isMatch) {
      return res.status(400).json({ message: '原密码错误' })
    }
    
    // 更新密码
    admin.password = newPassword
    await admin.save()
    
    res.json({ message: '密码修改成功' })
  } catch (error) {
    next(error)
  }
})

module.exports = router

