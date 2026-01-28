const Admin = require('../models/Admin')
const Category = require('../models/Category')
const config = require('../config')

// 初始化管理员账户
async function initAdmin() {
  try {
    const existingAdmin = await Admin.findOne({ username: config.admin.username })
    
    if (!existingAdmin) {
      await Admin.create({
        username: config.admin.username,
        password: config.admin.password
      })
      console.log(`✅ 默认管理员账户已创建: ${config.admin.username}`)
    }
  } catch (error) {
    console.error('创建管理员账户失败:', error)
  }
}

// 初始化默认分类
async function initCategories() {
  try {
    const count = await Category.countDocuments()
    
    if (count === 0) {
      const defaultCategories = [
        { name: '设计', icon: '🎨', description: 'UI/UX设计、平面设计、插画等', order: 1 },
        { name: '开发', icon: '💻', description: '网站开发、应用开发、工具开发等', order: 2 },
        { name: '摄影', icon: '📷', description: '人像摄影、风景摄影、产品摄影等', order: 3 },
        { name: '视频', icon: '🎬', description: '短视频、Vlog、动画等', order: 4 },
        { name: '写作', icon: '✍️', description: '文章、小说、诗歌等', order: 5 },
        { name: '音乐', icon: '🎵', description: '原创音乐、翻唱、编曲等', order: 6 },
        { name: '其他', icon: '📦', description: '其他技能作品', order: 99 }
      ]
      
      await Category.insertMany(defaultCategories)
      console.log('✅ 默认分类已创建')
    }
  } catch (error) {
    console.error('创建默认分类失败:', error)
  }
}

module.exports = {
  initAdmin,
  initCategories
}

