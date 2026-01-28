import api from '@/api'

const state = {
  list: [],
  currentCategory: null
}

const mutations = {
  SET_CATEGORIES(state, list) {
    state.list = list
  },
  SET_CURRENT_CATEGORY(state, category) {
    state.currentCategory = category
  }
}

const actions = {
  async fetchCategories({ commit }) {
    try {
      const res = await api.categories.getList()
      commit('SET_CATEGORIES', res.data)
      return res.data
    } catch (error) {
      console.error('获取分类列表失败:', error)
      throw error
    }
  },
  
  async fetchCategoryDetail({ commit }, id) {
    try {
      const res = await api.categories.getDetail(id)
      commit('SET_CURRENT_CATEGORY', res.data)
      return res.data
    } catch (error) {
      console.error('获取分类详情失败:', error)
      throw error
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

