export function decodeJwt(token) {
  try {
    const parts = String(token || '').split('.')
    if (parts.length < 2) return null
    const payload = parts[1]
    const json = decodeURIComponent(
      atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(json)
  } catch (e) {
    return null
  }
}

export function getAuthToken() {
  return localStorage.getItem('auth_token') || localStorage.getItem('admin_token') || localStorage.getItem('user_token') || ''
}

export function getAuthRole() {
  const token = getAuthToken()
  const payload = decodeJwt(token)
  if (payload?.role) return payload.role
  // 兼容旧 admin_token（之前没带 role 字段）
  if (!payload?.role && localStorage.getItem('admin_token')) return 'admin'
  return ''
}


