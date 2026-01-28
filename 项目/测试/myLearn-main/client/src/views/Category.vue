<template>
  <div class="category-page">
    <div class="container">
      <!-- 分类头部 -->
      <div class="category-header">
        <button class="back-btn" @click="$router.back()">
          <i class="el-icon-arrow-left"></i>
          返回
        </button>
        
        <div v-if="category" class="category-info">
          <h1>{{ category.name }}</h1>
          <p v-if="category.description">{{ category.description }}</p>
          <span class="work-count">共 {{ total }} 个作品</span>
        </div>
      </div>
      
      <!-- 作品列表 -->
      <div v-if="loading && !works.length" class="loading-state">
        <i class="el-icon-loading"></i>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="!works.length" class="empty-state">
        <i class="el-icon-folder-opened"></i>
        <p>该分类下暂无作品</p>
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
  </div>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'
import WorkCard from '@/components/WorkCard.vue'

export default {
  name: 'Category',
  components: {
    WorkCard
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
      category: 'currentCategory'
    }),
    ...mapGetters('works', ['hasMore']),
    categoryId() {
      return this.$route.params.id
    }
  },
  watch: {
    categoryId: {
      immediate: true,
      handler(newId) {
        if (newId) {
          this.loadData()
        }
      }
    }
  },
  methods: {
    ...mapActions('works', ['setFilters', 'loadMore']),
    ...mapActions('categories', ['fetchCategoryDetail']),
    ...mapActions(['setLoading']),
    
    async loadData() {
      this.setLoading(true)
      try {
        await Promise.all([
          this.fetchCategoryDetail(this.categoryId),
          this.setFilters({ category: this.categoryId })
        ])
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
.category-page {
  min-height: 100vh;
  padding: var(--spacing-lg) 0 var(--spacing-2xl);
}

.category-header {
  margin-bottom: var(--spacing-xl);
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  margin-bottom: var(--spacing-lg);
  transition: all var(--transition-fast);
  
  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

.category-info {
  h1 {
    font-size: 32px;
    font-weight: 700;
    margin-bottom: var(--spacing-sm);
  }
  
  p {
    font-size: 16px;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-sm);
  }
  
  .work-count {
    font-size: 14px;
    color: var(--text-muted);
  }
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
}

.load-more {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-2xl);
}
</style>

