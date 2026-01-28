function getFilenameFromUrl(url) {
  try {
    const clean = String(url || '').split('?')[0].split('#')[0]
    const name = clean.substring(clean.lastIndexOf('/') + 1)
    return name || 'download'
  } catch (e) {
    return 'download'
  }
}

/**
 * 下载文件（优先使用 <a download>；如果浏览器不支持/跨域，可能会打开新标签页）
 * @param {string} url
 * @param {string} [filename]
 */
export function downloadByUrl(url, filename) {
  if (!url) return
  const a = document.createElement('a')
  a.href = url
  a.download = filename || getFilenameFromUrl(url)
  a.target = '_blank'
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}


