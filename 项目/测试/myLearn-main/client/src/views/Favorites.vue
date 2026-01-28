<template>
  <div class="favorites-page">
    <div class="container">
      <div class="page-header">
        <h1>我的收藏</h1>
        <p class="sub">收藏的作品会显示在这里</p>
      </div>

      <div v-if="loading" class="loading-state">
        <i class="el-icon-loading"></i>
        <span>加载中...</span>
      </div>

      <div v-else-if="!list.length" class="empty-state">
        <i class="el-icon-star-off"></i>
        <p>暂无收藏</p>
        <router-link to="/" class="btn btn-outline">去逛逛</router-link>
      </div>

      <div v-else class="works-grid">
        <WorkCard v-for="work in list" :key="work._id" :work="work" class="stagger-item" />
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/api'
import WorkCard from '@/components/WorkCard.vue'

export default {
  name: 'Favorites',
  components: { WorkCard },
  data() {
    return {
      loading: true,
      list: []
    }
  },
  async created() {
    await this.load()
  },
  methods: {
    async load() {
      this.loading = true
      try {
        const res = await api.users.myFavorites()
        this.list = res?.data?.list || []
      } catch (e) {
        this.$message.error(e.response?.data?.message || '加载失败')
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.favorites-page {
  min-height: 100vh;
  padding: var(--spacing-xl) 0 var(--spacing-2xl);
}

.page-header {
  margin-bottom: var(--spacing-xl);
  h1 { font-size: 28px; font-weight: 700; }
  .sub { margin-top: 6px; font-size: 14px; color: var(--text-muted); }
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-lg);
  @media (max-width: 640px) { grid-template-columns: 1fr; }
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  color: var(--text-muted);

  i { font-size: 48px; margin-bottom: var(--spacing-md); }
  p { margin-bottom: var(--spacing-lg); }
}
</style>


