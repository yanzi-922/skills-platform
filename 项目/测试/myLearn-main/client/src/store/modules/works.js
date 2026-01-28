import api from '@/api'

const state = {
  list: [],
  detail: null,
  total: 0,
  currentPage: 1,
  pageSize: 12,
  filters: {
    category: '',
    keyword: '',
    tags: []
  }
}

const mutations = {
  SET_WORKS(state, { list, total }) {
    state.list = list
    state.total = total
  },
  APPEND_WORKS(state, { list, total }) {
    state.list = [...state.list, ...list]
    state.total = total
  },
  SET_WORK_DETAIL(state, work) {
    state.detail = work
  },
  SET_PAGE(state, page) {
    state.currentPage = page
  },
  SET_FILTERS(state, filters) {
    state.filters = { ...state.filters, ...filters }
  },
  UPDATE_WORK_LIKES(state, { workId, likes, liked }) {
    const work = state.list.find(w => w._id === workId)
    if (work) {
      work.likes = likes
      if (work.userState && typeof liked === 'boolean') {
        work.userState.liked = liked
      }
    }
    if (state.detail && state.detail._id === workId) {
      state.detail.likes = likes
      if (state.detail.userState && typeof liked === 'boolean') {
        state.detail.userState.liked = liked
      }
    }
  },
  RESET_WORKS(state) {
    state.list = []
    state.total = 0
    state.currentPage = 1
  }
}

const actions = {
  async fetchWorks({ commit, state }, { append = false } = {}) {
    try {
      const params = {
        page: state.currentPage,
        pageSize: state.pageSize,
        ...state.filters
      }
      const res = await api.works.getList(params)
      if (append) {
        commit('APPEND_WORKS', res.data)
      } else {
        commit('SET_WORKS', res.data)
      }
      return res.data
    } catch (error) {
      console.error('获取作品列表失败:', error)
      throw error
    }
  },
  
  async fetchWorkDetail({ commit }, id) {
    try {
      const res = await api.works.getDetail(id)
      commit('SET_WORK_DETAIL', res.data)
      return res.data
    } catch (error) {
      console.error('获取作品详情失败:', error)
      throw error
    }
  },
  
  async likeWork({ commit }, workId) {
    try {
      const res = await api.works.like(workId)
      commit('UPDATE_WORK_LIKES', { workId, likes: res.data.likes, liked: res.data.liked })
      return res.data
    } catch (error) {
      console.error('点赞失败:', error)
      throw error
    }
  },
  
  setFilters({ commit, dispatch }, filters) {
    commit('SET_FILTERS', filters)
    commit('SET_PAGE', 1)
    commit('RESET_WORKS')
    return dispatch('fetchWorks')
  },
  
  loadMore({ commit, state, dispatch }) {
    commit('SET_PAGE', state.currentPage + 1)
    return dispatch('fetchWorks', { append: true })
  }
}

const getters = {
  hasMore: state => state.list.length < state.total
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}

