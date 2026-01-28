const jwt = require('jsonwebtoken')
const config = require('../config')

function getBearerToken(req) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) return ''
  return authHeader.split(' ')[1] || ''
}

function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret)
}

// 要求登录（用户或管理员都可以）
const authMiddleware = (req, res, next) => {
  try {
    const token = getBearerToken(req)
    if (!token) {
      return res.status(401).json({ message: '未提供认证令牌' })
    }

    const decoded = verifyToken(token)
    req.auth = decoded
    if (decoded.role === 'admin') req.admin = decoded
    if (decoded.role === 'user') req.user = decoded
    
    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: '登录已过期，请重新登录' })
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: '无效的认证令牌' })
    }
    return res.status(500).json({ message: '认证失败' })
  }
}

// 可选认证（不强制要求登录）
const optionalAuth = (req, res, next) => {
  try {
    const token = getBearerToken(req)
    if (token) {
      const decoded = verifyToken(token)
      req.auth = decoded
      if (decoded.role === 'admin') req.admin = decoded
      if (decoded.role === 'user') req.user = decoded
    }
    
    next()
  } catch (error) {
    // 认证失败也继续，只是没有 admin 信息
    next()
  }
}

// 仅允许普通用户
const userAuthMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (!req.user) return res.status(403).json({ message: '需要用户登录' })
    next()
  })
}

// 仅允许管理员
const adminAuthMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (!req.admin) return res.status(403).json({ message: '需要管理员权限' })
    next()
  })
}

module.exports = {
  authMiddleware,
  optionalAuth,
  userAuthMiddleware,
  adminAuthMiddleware
}

