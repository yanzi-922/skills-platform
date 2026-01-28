import Vue from 'vue'
import Vuex from 'vuex'
import works from './modules/works'
import categories from './modules/categories'
import admin from './modules/admin'
import user from './modules/user'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    loading: false,
    searchKeyword: ''
  },
  mutations: {
    SET_LOADING(state, status) {
      state.loading = status
    },
    SET_SEARCH_KEYWORD(state, keyword) {
      state.searchKeyword = keyword
    }
  },
  actions: {
    setLoading({ commit }, status) {
      commit('SET_LOADING', status)
    },
    setSearchKeyword({ commit }, keyword) {
      commit('SET_SEARCH_KEYWORD', keyword)
    }
  },
  modules: {
    works,
    categories,
    admin,
    user
  }
})

