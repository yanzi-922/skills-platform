const express = require('express')
const router = express.Router()
const Category = require('../models/Category')
const Work = require('../models/Work')
const { authMiddleware } = require('../middleware/auth')

// 获取分类列表
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find()
      .sort({ order: 1 })
      .lean()
    
    res.json({ data: categories })
  } catch (error) {
    next(error)
  }
})

// 获取分类详情
router.get('/:id', async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).lean()
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' })
    }
    
    res.json({ data: category })
  } catch (error) {
    next(error)
  }
})

// 创建分类（需要管理员权限）
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { name, description, icon, order } = req.body
    
    const category = await Category.create({
      name,
      description,
      icon,
      order
    })
    
    res.status(201).json({ data: category })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: '分类名称已存在' })
    }
    next(error)
  }
})

// 更新分类（需要管理员权限）
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { name, description, icon, order } = req.body
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description, icon, order },
      { new: true, runValidators: true }
    )
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' })
    }
    
    res.json({ data: category })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: '分类名称已存在' })
    }
    next(error)
  }
})

// 删除分类（需要管理员权限）
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id)
    
    if (!category) {
      return res.status(404).json({ message: '分类不存在' })
    }
    
    // 将该分类下的作品设为未分类
    await Work.updateMany(
      { category: req.params.id },
      { $unset: { category: '' } }
    )
    
    res.json({ message: '删除成功' })
  } catch (error) {
    next(error)
  }
})

module.exports = router

