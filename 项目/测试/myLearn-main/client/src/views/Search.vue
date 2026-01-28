<template>
  <div class="search-page">
    <div class="container">
      <!-- 搜索头部 -->
      <div class="search-header">
        <h1>搜索结果</h1>
        <p v-if="keyword">
          关键词: <span class="highlight">"{{ keyword }}"</span>
          <span v-if="tag"> / 标签: <span class="highlight">#{{ tag }}</span></span>
        </p>
        <span class="result-count">找到 {{ total }} 个相关作品</span>
      </div>
      
      <!-- 筛选器 -->
      <div class="search-filters">
        <el-input
          v-model="searchInput"
          placeholder="搜索作品..."
          prefix-icon="el-icon-search"
          clearable
          class="search-input"
          @keyup.enter.native="handleSearch"
        />
        <el-select 
          v-model="selectedCategory" 
          placeholder="选择分类"
          clearable
          @change="handleFilter"
        >
          <el-option
            v-for="cat in categories"
            :key="cat._id"
            :label="cat.name"
            :value="cat._id"
          />
        </el-select>
      </div>
      
      <!-- 作品列表 -->
      <div v-if="loading && !works.length" class="loading-state">
        <i class="el-icon-loading"></i>
        <span>搜索中...</span>
      </div>
      
      <div v-else-if="!works.length" class="empty-state">
        <i class="el-icon-search"></i>
        <p>没有找到相关作品</p>
        <router-link to="/" class="btn btn-outline">浏览全部作品</router-link>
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
  name: 'Search',
  components: {
    WorkCard
  },
  data() {
    return {
      searchInput: '',
      selectedCategory: ''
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
    ...mapGetters('works', ['hasMore']),
    keyword() {
      return this.$route.query.q || ''
    },
    tag() {
      return this.$route.query.tag || ''
    }
  },
  watch: {
    '$route.query': {
      immediate: true,
      handler() {
        this.searchInput = this.keyword
        this.loadData()
      }
    }
  },
  created() {
    this.fetchCategories()
  },
  methods: {
    ...mapActions('works', ['setFilters', 'loadMore']),
    ...mapActions('categories', ['fetchCategories']),
    ...mapActions(['setLoading']),
    
    async loadData() {
      this.setLoading(true)
      try {
        const filters = {
          keyword: this.keyword,
          tags: this.tag ? [this.tag] : [],
          category: this.selectedCategory
        }
        await this.setFilters(filters)
      } finally {
        this.setLoading(false)
      }
    },
    
    handleSearch() {
      const query = {}
      if (this.searchInput.trim()) {
        query.q = this.searchInput.trim()
      }
      if (this.tag) {
        query.tag = this.tag
      }
      this.$router.push({ path: '/search', query })
    },
    
    handleFilter() {
      this.loadData()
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
.search-page {
  min-height: 100vh;
  padding: var(--spacing-xl) 0 var(--spacing-2xl);
}

.search-header {
  margin-bottom: var(--spacing-xl);
  
  h1 {
    font-size: 28px;
    font-weight: 700;
    margin-bottom: var(--spacing-sm);
  }
  
  p {
    font-size: 16px;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-sm);
  }
  
  .highlight {
    color: var(--primary-color);
    font-weight: 500;
  }
  
  .result-count {
    font-size: 14px;
    color: var(--text-muted);
  }
}

.search-filters {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-xl);
  flex-wrap: wrap;
  
  .search-input {
    flex: 1;
    min-width: 200px;
    max-width: 400px;
  }
  
  ::v-deep .el-input__inner,
  ::v-deep .el-select .el-input__inner {
    background: var(--bg-secondary);
    border-color: var(--border-color);
    color: var(--text-primary);
    
    &::placeholder {
      color: var(--text-muted);
    }
    
    &:focus {
      border-color: var(--primary-color);
    }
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
  
  p {
    margin-bottom: var(--spacing-lg);
  }
}

.load-more {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-2xl);
}
</style>

