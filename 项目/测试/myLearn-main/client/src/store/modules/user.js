import api from '@/api'
import { getAuthRole, getAuthToken } from '@/utils/jwt'

const state = {
  isAuthenticated: getAuthRole() === 'user' && !!getAuthToken(),
  profile: null
}

const mutations = {
  SET_AUTH(state, { token, user }) {
    state.isAuthenticated = true
    state.profile = user
    localStorage.setItem('auth_token', token)
    // 清理旧 key，避免混用
    localStorage.removeItem('user_token')
  },
  SET_PROFILE(state, profile) {
    state.profile = profile
    state.isAuthenticated = true
  },
  CLEAR_AUTH(state) {
    state.isAuthenticated = false
    state.profile = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_token')
  }
}

const actions = {
  async register({ commit }, payload) {
    const res = await api.auth.register(payload)
    commit('SET_AUTH', res.data)
    return res.data
  },
  async login({ commit }, payload) {
    const res = await api.auth.login(payload)
    commit('SET_AUTH', res.data)
    return res.data
  },
  logout({ commit }) {
    commit('CLEAR_AUTH')
  },
  async fetchMe({ commit }) {
    const res = await api.auth.me()
    commit('SET_PROFILE', res.data)
    return res.data
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}


