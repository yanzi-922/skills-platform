/**
 * 作品内容安全检测（轻量版）
 * - 只做文本层面的安全过滤：敏感词/明显违规信息（联系方式引流等）
 * - 可通过环境变量扩展：SAFETY_BANNED_KEYWORDS（逗号分隔）
 */

const DEFAULT_BANNED_KEYWORDS = [
  // 色情/涉黄（示例）
  '成人视频',
  '约炮',
  '裸聊',
  '色情网',
  '成人视频下载',
  // 赌博/诈骗（示例）
  '博彩',
  '赌博',
  '稳赚',
  '返利',
  '刷流水',
  // 违法交易（示例）
  '售枪',
  '卖枪',
  '毒品',
  '冰毒',
  '大麻',
  // 引流（示例）
  '加微信',
  'vx',
  'wechat',
  'QQ',
  '群号'
]

// 一些明显的联系方式/引流模式（宁可误杀也别漏）
const DEFAULT_BANNED_PATTERNS = [
  /\b\d{5,12}\b/g, // 可能的 QQ / 群号
  /\b1\d{10}\b/g, // 中国手机号
  /\bweixin\b|\bwechat\b|\bvx\b/gi,
  /加\s*(微|vx|v|V|wechat|weixin)/gi,
  /私信|拉群|进群|群聊/gi
]

function normalizeText(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
}

function getEnvKeywords() {
  const raw = process.env.SAFETY_BANNED_KEYWORDS
  if (!raw) return []
  return raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
}

function containsKeyword(haystack, keyword) {
  if (!keyword) return false
  return haystack.toLowerCase().includes(String(keyword).toLowerCase())
}

/**
 * @param {object} work
 * @param {string} work.title
 * @param {string} work.description
 * @param {string[]} work.tags
 * @returns {{ ok: boolean, reasons: string[] }}
 */
function checkWorkSafety(work = {}) {
  const title = normalizeText(work.title)
  const description = normalizeText(work.description)
  const tags = Array.isArray(work.tags) ? work.tags.map(normalizeText) : []

  const combined = [title, description, ...tags].join(' | ')

  const reasons = []

  const bannedKeywords = [...DEFAULT_BANNED_KEYWORDS, ...getEnvKeywords()]
  for (const kw of bannedKeywords) {
    if (containsKeyword(combined, kw)) {
      reasons.push(`包含敏感词：${kw}`)
      break
    }
  }

  for (const re of DEFAULT_BANNED_PATTERNS) {
    if (re.test(combined)) {
      reasons.push('包含疑似联系方式/引流信息')
      break
    }
  }

  return { ok: reasons.length === 0, reasons }
}

module.exports = {
  checkWorkSafety
}


