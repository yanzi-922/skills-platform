<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">Skills</span> 作品展示平台
        </h1>
        <p class="hero-subtitle">展示你的技能，分享你的创作，让世界看到你的才华</p>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-number">{{ total }}</span>
            <span class="stat-label">作品数量</span>
          </div>
          <div class="stat-item">
            <span class="stat-number">{{ categories.length }}</span>
            <span class="stat-label">技能分类</span>
          </div>
        </div>
      </div>
      <div class="hero-bg">
        <div class="glow glow-1"></div>
        <div class="glow glow-2"></div>
      </div>
    </section>
    
    <!-- 分类导航 -->
    <section class="category-nav">
      <div class="container">
        <div class="category-list">
          <button 
            class="category-btn"
            :class="{ active: !currentCategory }"
            @click="selectCategory(null)"
          >
            全部
          </button>
          <button 
            v-for="cat in categories" 
            :key="cat._id"
            class="category-btn"
            :class="{ active: currentCategory === cat._id }"
            @click="selectCategory(cat._id)"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>
    </section>
    
    <!-- 作品列表 -->
    <section class="works-section">
      <div class="container">
        <!-- 下载排行 -->
        <div v-if="topDownloads.length" class="rank-card">
          <div class="rank-header">
            <h3>
              <i class="el-icon-trophy"></i>
              下载排行
            </h3>
            <span class="rank-sub">Top {{ topDownloads.length }}</span>
          </div>
          <div class="rank-list">
            <router-link
              v-for="(item, idx) in topDownloads"
              :key="item._id"
              class="rank-item"
              :to="`/work/${item._id}`"
            >
              <span class="rank-no">{{ idx + 1 }}</span>
              <span class="rank-title">{{ item.title }}</span>
              <span class="rank-num">
                <i class="el-icon-download"></i>
                {{ item.downloads || 0 }}
              </span>
            </router-link>
          </div>
        </div>

        <div v-if="loading && !works.length" class="loading-state">
          <i class="el-icon-loading"></i>
          <span>加载中...</span>
        </div>
        
        <div v-else-if="!works.length" class="empty-state">
          <i class="el-icon-folder-opened"></i>
          <p>暂无作品</p>
        </div>
        
        <template v-else>
          <div class="works-grid">
            <WorkCard 
              v-for="work in works" 
              :key="work._id" 
              :work="work"
              class="stagger-item"
            />
          </div>
          
          <!-- 加载更多 -->
          <div v-if="hasMore" class="load-more">
            <button 
              class="btn btn-outline"
              :disabled="loading"
              @click="loadMore"
            >
              <i v-if="loading" class="el-icon-loading"></i>
              <span>{{ loading ? '加载中...' : '加载更多' }}</span>
            </button>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'
import WorkCard from '@/components/WorkCard.vue'
import api from '@/api'

export default {
  name: 'Home',
  components: {
    WorkCard
  },
  data() {
    return {
      currentCategory: null,
      topDownloads: []
    }
  },
  computed: {
    ...mapState({
      loading: state => state.loading
    }),
    ...mapState('works', {
      works: 'list',
      total: 'total'
    }),
    ...mapState('categories', {
      categories: 'list'
    }),
    ...mapGetters('works', ['hasMore'])
  },
  created() {
    this.initData()
  },
  methods: {
    ...mapActions('works', ['fetchWorks', 'setFilters', 'loadMore']),
    ...mapActions('categories', ['fetchCategories']),
    ...mapActions(['setLoading']),
    
    async initData() {
      this.setLoading(true)
      try {
        const [_, __, top] = await Promise.all([
          this.fetchCategories(),
          this.fetchWorks(),
          api.works.getTopDownloads(8)
        ])
        this.topDownloads = top?.data?.list || []
      } finally {
        this.setLoading(false)
      }
    },
    
    async selectCategory(categoryId) {
      this.currentCategory = categoryId
      this.setLoading(true)
      try {
        await this.setFilters({ category: categoryId || '' })
      } finally {
        this.setLoading(false)
      }
    },
    
    async loadMore() {
      this.setLoading(true)
      try {
        await this.$store.dispatch('works/loadMore')
      } finally {
        this.setLoading(false)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
}

// Hero Section
.hero {
  position: relative;
  padding: var(--spacing-2xl) var(--spacing-lg);
  text-align: center;
  overflow: hidden;
  
  @media (min-width: 768px) {
    padding: 80px var(--spacing-lg);
  }
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 36px;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: var(--spacing-lg);
  
  @media (min-width: 768px) {
    font-size: 56px;
  }
}

.gradient-text {
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xl);
  
  @media (min-width: 768px) {
    font-size: 20px;
  }
}

.hero-stats {
  display: flex;
  justify-content: center;
  gap: var(--spacing-2xl);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 14px;
  color: var(--text-muted);
  margin-top: var(--spacing-xs);
}

.hero-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.3;
  
  &-1 {
    width: 400px;
    height: 400px;
    background: var(--primary-color);
    top: -100px;
    right: -100px;
  }
  
  &-2 {
    width: 300px;
    height: 300px;
    background: var(--accent-color);
    bottom: -50px;
    left: -50px;
  }
}

// Category Navigation
.category-nav {
  padding: var(--spacing-lg) 0;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 72px;
  z-index: 50;
}

.category-list {
  display: flex;
  gap: var(--spacing-sm);
  overflow-x: auto;
  padding-bottom: var(--spacing-xs);
  -webkit-overflow-scrolling: touch;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
}

.category-btn {
  flex-shrink: 0;
  padding: var(--spacing-sm) var(--spacing-lg);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
  
  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
  
  &.active {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: white;
  }
}

// Works Section
.works-section {
  padding: var(--spacing-2xl) 0;
}

.rank-card {
  margin-bottom: var(--spacing-xl);
  padding: var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
}

.rank-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);

  h3 {
    font-size: 16px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
  }

  .rank-sub {
    font-size: 12px;
    color: var(--text-muted);
  }
}

.rank-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--spacing-sm);
}

.rank-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  text-decoration: none;
  transition: all var(--transition-fast);

  &:hover {
    border-color: var(--primary-color);
    color: var(--text-primary);
  }
}

.rank-no {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: white;
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
  flex-shrink: 0;
}

.rank-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-num {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-lg);
  
  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-2xl);
  color: var(--text-muted);
  
  i {
    font-size: 48px;
    margin-bottom: var(--spacing-md);
  }
  
  p {
    font-size: 16px;
  }
}

.load-more {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-2xl);
  
  .btn {
    min-width: 160px;
  }
}
</style>

