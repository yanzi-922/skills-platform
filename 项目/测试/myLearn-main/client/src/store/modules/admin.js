import api from '@/api'
import { getAuthRole, getAuthToken } from '@/utils/jwt'

const state = {
  isAuthenticated: getAuthRole() === 'admin' && !!getAuthToken(),
  adminInfo: null
}

const mutations = {
  SET_AUTH(state, { token, adminInfo }) {
    state.isAuthenticated = true
    state.adminInfo = adminInfo
    localStorage.setItem('auth_token', token)
    // 兼容旧 key
    localStorage.setItem('admin_token', token)
  },
  CLEAR_AUTH(state) {
    state.isAuthenticated = false
    state.adminInfo = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('admin_token')
  }
}

const actions = {
  async login({ commit }, credentials) {
    try {
      const res = await api.admin.login(credentials)
      commit('SET_AUTH', res.data)
      return res.data
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  },
  
  logout({ commit }) {
    commit('CLEAR_AUTH')
  },
  
  async checkAuth({ commit }) {
    const token = getAuthToken()
    if (!token) {
      commit('CLEAR_AUTH')
      return false
    }
    try {
      const res = await api.admin.checkToken()
      commit('SET_AUTH', { token, adminInfo: res.data })
      return true
    } catch (error) {
      commit('CLEAR_AUTH')
      return false
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

