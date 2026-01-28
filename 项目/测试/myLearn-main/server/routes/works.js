const express = require('express')
const router = express.Router()
const path = require('path')
const fs = require('fs')
const Work = require('../models/Work')
const User = require('../models/User')
const WorkLike = require('../models/WorkLike')
const { authMiddleware, adminAuthMiddleware, userAuthMiddleware, optionalAuth } = require('../middleware/auth')
const { checkWorkSafety } = require('../utils/safety')

function safeFilename(name) {
  const s = String(name || 'work')
  // 去掉 Windows/Mac/Linux 都不安全的字符
  return s.replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, ' ').trim() || 'work'
}

function isValidWorkFiles(files) {
  if (!Array.isArray(files) || files.length === 0) return false
  return files.every(f => f && typeof f.url === 'string' && f.url.trim())
}

function getWorkFileZipEntryName(f, index) {
  // 优先使用用户上传时的 name，其次用 url 的文件名
  const url = String(f?.url || '')
  const fromUrl = decodeURIComponent(url.split('?')[0].split('#')[0]).split('/').pop()
  const base = String(f?.name || fromUrl || `file-${index + 1}`).trim()
  return safeFilename(base) || `file-${index + 1}`
}

function toLocalUploadPath(url) {
  if (!url || typeof url !== 'string') return null
  if (!url.startsWith('/uploads/')) return null
  // server/app.js 里静态目录是 __dirname/uploads
  // 这里 routes 在 server/routes 下，所以 uploads 在 ../uploads
  return path.join(__dirname, '..', url.replace('/uploads/', 'uploads/'))
}

function escapeHtml(input) {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildWorkHtml(work) {
  const title = escapeHtml(work.title || '作品')
  const desc = escapeHtml(work.description || '')
  const tags = Array.isArray(work.tags) ? work.tags : []

  const files = Array.isArray(work.files) ? work.files : []

  const fileItems = files.map((f, idx) => {
    const name = escapeHtml(f.name || `file-${idx + 1}`)
    const ext = path.extname(String(f.url || '').split('?')[0]) || ''
    const file = `media/files/file-${idx + 1}${ext}`
    return `<div class="file-item">
      <a href="${file}" download>${name}</a>
      <span class="file-meta">${escapeHtml(f.mimetype || '')} ${f.size ? `· ${Math.round(f.size / 1024)}KB` : ''}</span>
    </div>`
  }).join('\n')

  const tagItems = tags.length
    ? `<div class="tags">${tags.map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join(' ')}</div>`
    : ''

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${title}</title>
  <style>
    body{font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial; padding:24px; max-width: 980px; margin: 0 auto; color:#0f172a;}
    h1{margin:0 0 8px 0;}
    .meta{color:#64748b; font-size: 14px; margin-bottom: 16px;}
    .desc{white-space: pre-wrap; line-height: 1.7; margin: 16px 0;}
    .tags{margin: 12px 0 20px 0;}
    .tag{display:inline-block; padding: 2px 10px; border-radius: 999px; background:#eef2ff; color:#4f46e5; margin-right: 8px; font-size: 13px;}
    .grid{display:grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px;}
    .media-item{margin:0; border:1px solid #e2e8f0; border-radius: 12px; overflow:hidden; background:#fff;}
    .media-item img{width:100%; height:220px; object-fit:cover; display:block;}
    .media-item video{width:100%; height:220px; background:#000; display:block;}
    .media-item figcaption{padding:10px 12px; font-size: 13px; color:#475569;}
    .file-list{display:flex; flex-direction:column; gap:10px;}
    .file-item{padding:12px; border:1px solid #e2e8f0; border-radius: 12px; background:#fff;}
    .file-meta{display:block; margin-top:6px; color:#64748b; font-size:12px;}
    a{color:#4f46e5; text-decoration:none;}
    a:hover{text-decoration:underline;}
    .tip{margin-top: 20px; font-size: 13px; color:#64748b;}
  </style>
</head>
<body>
  <h1>${title}</h1>
  <div class="meta">下载导出时间：${escapeHtml(new Date().toISOString())}</div>
  ${tagItems}
  <div class="desc">${desc}</div>

  ${files.length ? `<h2>作品文件</h2><div class="file-list">${fileItems}</div>` : ''}

  <div class="tip">说明：本文件为离线导出，媒体文件位于本目录下的 <code>media/</code> 中。可使用浏览器“打印”功能导出为 PDF。</div>
</body>
</html>`
}

// 获取作品列表
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, pageSize = 12, category, keyword, tags } = req.query
    
    const query = {}
    
    // 分类筛选
    if (category) {
      query.category = category
    }
    
    // 关键词搜索
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { tags: { $regex: keyword, $options: 'i' } }
      ]
    }
    
    // 标签筛选
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags]
      query.tags = { $in: tagArray }
    }
    
    const skip = (parseInt(page) - 1) * parseInt(pageSize)
    const limit = parseInt(pageSize)
    
    const [list, total] = await Promise.all([
      Work.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Work.countDocuments(query)
    ])
    
    res.json({
      data: { list, total }
    })
  } catch (error) {
    next(error)
  }
})

// 下载量排行榜
// GET /api/works/top-downloads?limit=10
router.get('/top-downloads', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit || '10', 10) || 10, 50)
    const list = await Work.find({})
      .sort({ downloads: -1, createdAt: -1 })
      .limit(limit)
      .lean()

    res.json({ data: { list } })
  } catch (error) {
    next(error)
  }
})

// 获取作品详情
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const work = await Work.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } }, // 增加浏览量
      { new: true }
    ).lean()
    
    if (!work) {
      return res.status(404).json({ message: '作品不存在' })
    }
    
    // 附带用户态（是否点赞/是否收藏）
    let userState = null
    if (req.user) {
      const [liked, me] = await Promise.all([
        WorkLike.findOne({ workId: req.params.id, userId: req.user.id }).lean(),
        User.findById(req.user.id).select('favorites').lean()
      ])
      const favorited = !!(me?.favorites || []).find(wid => String(wid) === String(req.params.id))
      userState = { liked: !!liked, favorited }
    }
    res.json({ data: { ...work, userState } })
  } catch (error) {
    next(error)
  }
})

// 下载作品（zip：仅包含用户上传的作品文件 files）
router.get('/:id/download', async (req, res, next) => {
  try {
    let archiver
    try {
      // 延迟加载，避免依赖缺失导致整个服务启动失败
      archiver = require('archiver')
    } catch (e) {
      return res.status(500).json({
        message: '下载功能依赖未安装：请在 server 目录执行 npm install（需要安装 archiver）'
      })
    }

    // 统计下载量：每次下载 +1
    const work = await Work.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    ).lean()
    if (!work) {
      return res.status(404).json({ message: '作品不存在' })
    }

    const zipName = `${safeFilename(work.title)}-files.zip`
    res.setHeader('Content-Type', 'application/zip')
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(zipName)}"`)

    const archive = archiver('zip', { zlib: { level: 9 } })
    archive.on('error', (err) => next(err))
    archive.pipe(res)

    const skipped = []
    const addFileIfExists = (url, nameInZip) => {
      const p = toLocalUploadPath(url)
      if (!p) {
        if (url) skipped.push(url)
        return
      }
      if (!fs.existsSync(p)) {
        skipped.push(url)
        return
      }
      archive.file(p, { name: nameInZip })
    }

    // 只打包作品文件（根目录），并尽量保留原始文件名
    const usedNames = new Set()
    ;(work.files || []).forEach((f, idx) => {
      const url = f && f.url
      if (!url) return
      let nameInZip = getWorkFileZipEntryName(f, idx)
      // 去重：同名追加序号
      if (usedNames.has(nameInZip)) {
        const ext = path.extname(nameInZip)
        const base = ext ? nameInZip.slice(0, -ext.length) : nameInZip
        let n = 2
        while (usedNames.has(`${base}(${n})${ext}`)) n += 1
        nameInZip = `${base}(${n})${ext}`
      }
      usedNames.add(nameInZip)
      addFileIfExists(url, nameInZip)
    })

    if (skipped.length) {
      archive.append(
        `以下资源不在本机 uploads 目录中或文件不存在，已跳过打包：\n\n${skipped.join('\n')}\n`,
        { name: 'SKIPPED_URLS.txt' }
      )
    }

    await archive.finalize()
  } catch (error) {
    next(error)
  }
})

function canEditWork(req, work) {
  if (!work) return false
  if (req.admin) return true
  if (req.user && work.ownerId) return String(work.ownerId) === String(req.user.id)
  return false
}

// 创建作品（需要登录：用户/管理员）
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category, tags, coverImage, files } = req.body

    // skills 安全检测（发布前拦截）
    const safety = checkWorkSafety({ title, description, tags })
    if (!safety.ok) {
      return res.status(400).json({
        message: `安全检测未通过：${safety.reasons[0] || '内容不合规'}`
      })
    }
    
    // 作品文件必填
    if (!isValidWorkFiles(files)) {
      return res.status(400).json({ message: '请至少上传一个作品文件（.md/.pdf/.zip）' })
    }

    const ownerId = req.user ? req.user.id : null

    const work = await Work.create({
      ownerId,
      title,
      description,
      category,
      tags,
      coverImage,
      files
    })
    
    res.status(201).json({ data: work })
  } catch (error) {
    next(error)
  }
})

// 更新作品（需要登录：管理员 或 作品作者）
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { title, description, category, tags, coverImage, files } = req.body

    // 作品文件必填
    if (!isValidWorkFiles(files)) {
      return res.status(400).json({ message: '请至少上传一个作品文件（.md/.pdf/.zip）' })
    }

    // skills 安全检测（更新前拦截）
    const safety = checkWorkSafety({ title, description, tags })
    if (!safety.ok) {
      return res.status(400).json({
        message: `安全检测未通过：${safety.reasons[0] || '内容不合规'}`
      })
    }
    
    const existing = await Work.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ message: '作品不存在' })
    }
    if (!canEditWork(req, existing)) {
      return res.status(403).json({ message: '没有权限编辑该作品' })
    }

    const work = await Work.findByIdAndUpdate(
      req.params.id,
      { title, description, category, tags, coverImage, files },
      { new: true, runValidators: true }
    )
    
    if (!work) {
      return res.status(404).json({ message: '作品不存在' })
    }
    
    res.json({ data: work })
  } catch (error) {
    next(error)
  }
})

// 删除作品（需要登录：管理员 或 作品作者）
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    const existing = await Work.findById(req.params.id)
    if (!existing) {
      return res.status(404).json({ message: '作品不存在' })
    }
    if (!canEditWork(req, existing)) {
      return res.status(403).json({ message: '没有权限删除该作品' })
    }

    const work = await Work.findByIdAndDelete(req.params.id)
    
    if (!work) {
      return res.status(404).json({ message: '作品不存在' })
    }
    
    res.json({ message: '删除成功' })
  } catch (error) {
    next(error)
  }
})

// 点赞/取消点赞（需要用户登录）
router.post('/:id/like', userAuthMiddleware, async (req, res, next) => {
  try {
    const workId = req.params.id
    const userId = req.user.id

    const exists = await WorkLike.findOne({ workId, userId }).lean()
    if (exists) {
      await WorkLike.deleteOne({ workId, userId })
      const work = await Work.findByIdAndUpdate(
        workId,
        { $inc: { likes: -1 } },
        { new: true }
      ).lean()
      if (!work) return res.status(404).json({ message: '作品不存在' })
      return res.json({ data: { liked: false, likes: Math.max(0, work.likes || 0) } })
    }

    await WorkLike.create({ workId, userId })
    const work = await Work.findByIdAndUpdate(
      workId,
      { $inc: { likes: 1 } },
      { new: true }
    ).lean()
    if (!work) return res.status(404).json({ message: '作品不存在' })
    res.json({ data: { liked: true, likes: work.likes || 0 } })
  } catch (error) {
    // 唯一索引冲突等情况：直接视为已点赞
    if (error && error.code === 11000) {
      const work = await Work.findById(req.params.id).lean()
      return res.json({ data: { liked: true, likes: work?.likes || 0 } })
    }
    next(error)
  }
})

// 收藏/取消收藏（需要用户登录）
router.post('/:id/favorite', userAuthMiddleware, async (req, res, next) => {
  try {
    const workId = String(req.params.id)
    const user = await User.findById(req.user.id).select('favorites').lean()
    if (!user) return res.status(401).json({ message: '用户不存在' })

    const favorites = Array.isArray(user.favorites) ? user.favorites.map(String) : []
    const has = favorites.includes(workId)

    if (has) {
      await User.updateOne(
        { _id: req.user.id },
        { $pull: { favorites: req.params.id } }
      )
      return res.json({ data: { favorited: false } })
    }

    await User.updateOne(
      { _id: req.user.id },
      { $addToSet: { favorites: req.params.id } }
    )
    res.json({ data: { favorited: true } })
  } catch (error) {
    next(error)
  }
})

module.exports = router

