import axios from 'axios'
import {
  Message
} from 'element-ui'
import router from '@/router'

function getAuthToken() {
  // 兼容旧 key：admin_token / user_token
  return localStorage.getItem('auth_token') || localStorage.getItem('admin_token') || localStorage.getItem('user_token') || ''
}

// 创建 axios 实例
const instance = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
instance.interceptors.request.use(
  config => {
    const token = getAuthToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
instance.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    const {
      response
    } = error
    if (response) {
      switch (response.status) {
        case 401:
          localStorage.removeItem('auth_token')
          localStorage.removeItem('admin_token')
          localStorage.removeItem('user_token')
          Message.error('登录已过期，请重新登录')
          // 根据当前路径跳转到对应登录页
          if (router.currentRoute.path.startsWith('/admin')) {
            router.push('/admin/login')
          } else {
            router.push('/login')
          }
          break
        case 403:
          Message.error('没有权限执行此操作')
          break
        case 404:
          Message.error('请求的资源不存在')
          break
        case 500:
          Message.error('服务器错误，请稍后重试')
          break
        default:
          Message.error(response.data?.message || '请求失败')
      }
    } else {
      Message.error('网络连接失败，请检查网络')
    }
    return Promise.reject(error)
  }
)

// API 接口封装
const api = {
  // 作品相关
  works: {
    getList(params) {
      return instance.get('/works', {
        params
      })
    },
    getDetail(id) {
      return instance.get(`/works/${id}`)
    },
    getTopDownloads(limit = 10) {
      return instance.get('/works/top-downloads', {
        params: {
          limit
        }
      })
    },
    create(data) {
      return instance.post('/works', data)
    },
    update(id, data) {
      return instance.put(`/works/${id}`, data)
    },
    delete(id) {
      return instance.delete(`/works/${id}`)
    },
    like(id) {
      return instance.post(`/works/${id}/like`)
    },
    favorite(id) {
      return instance.post(`/works/${id}/favorite`)
    }
  },

  // 分类相关
  categories: {
    getList() {
      return instance.get('/categories')
    },
    getDetail(id) {
      return instance.get(`/categories/${id}`)
    },
    create(data) {
      return instance.post('/categories', data)
    },
    update(id, data) {
      return instance.put(`/categories/${id}`, data)
    },
    delete(id) {
      return instance.delete(`/categories/${id}`)
    }
  },

  // 评论相关
  comments: {
    getList(workId, params) {
      return instance.get(`/works/${workId}/comments`, {
        params
      })
    },
    create(workId, data) {
      return instance.post(`/works/${workId}/comments`, data)
    },
    delete(workId, commentId) {
      return instance.delete(`/works/${workId}/comments/${commentId}`)
    }
  },

  // 文件上传
  upload: {
    file(file, onProgress) {
      const formData = new FormData()
      formData.append('file', file)
      return instance.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: progressEvent => {
          if (onProgress) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
            onProgress(percent)
          }
        }
      })
    }
  },

  // 管理员相关
  admin: {
    login(data) {
      return instance.post('/admin/login', data)
    },
    checkToken() {
      return instance.get('/admin/check')
    }
  },

  // 用户相关
  auth: {
    register(data) {
      return instance.post('/auth/register', data)
    },
    login(data) {
      return instance.post('/auth/login', data)
    },
    me() {
      return instance.get('/auth/me')
    }
  },

  users: {
    getProfile(id) {
      return instance.get(`/users/${id}`)
    },
    follow(id) {
      return instance.post(`/users/${id}/follow`)
    },
    myFavorites() {
      return instance.get('/users/me/favorites/list')
    }
  }
}

export default api
