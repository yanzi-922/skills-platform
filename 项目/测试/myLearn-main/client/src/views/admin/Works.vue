<template>
  <div class="admin-works">
    <div class="page-header">
      <h1>作品管理</h1>
      <router-link to="/admin/works/create" class="btn btn-primary">
        <i class="el-icon-plus"></i>
        添加作品
      </router-link>
    </div>
    
    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索作品..."
        prefix-icon="el-icon-search"
        clearable
        style="width: 240px"
        @keyup.enter.native="handleSearch"
      />
      <el-select 
        v-model="filterCategory" 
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
    <div class="works-table">
      <el-table
        v-loading="loading"
        :data="works"
        style="width: 100%"
      >
        <el-table-column label="封面" width="100">
          <template slot-scope="scope">
            <img 
              :src="scope.row.coverImage || defaultCover" 
              class="cover-thumb"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="title" label="标题" min-width="200">
          <template slot-scope="scope">
            <div class="title-cell">
              <span class="title">{{ scope.row.title }}</span>
              <span class="desc">{{ scope.row.description }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="分类" width="120">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.category" size="small">
              {{ getCategoryName(scope.row.category) }}
            </el-tag>
            <span v-else class="text-muted">未分类</span>
          </template>
        </el-table-column>
        
        <el-table-column label="数据" width="150">
          <template slot-scope="scope">
            <div class="stats-cell">
              <span><i class="el-icon-view"></i> {{ scope.row.views || 0 }}</span>
              <span><i class="el-icon-star-off"></i> {{ scope.row.likes || 0 }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="创建时间" width="160">
          <template slot-scope="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="180" fixed="right">
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="small"
              @click="viewWork(scope.row._id)"
            >
              查看
            </el-button>
            <el-button 
              type="text" 
              size="small"
              @click="editWork(scope.row._id)"
            >
              编辑
            </el-button>
            <el-button 
              type="text" 
              size="small"
              class="danger-btn"
              @click="deleteWork(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div v-if="total > pageSize" class="pagination">
        <el-pagination
          :current-page.sync="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/api'
import { mapState, mapActions } from 'vuex'

export default {
  name: 'AdminWorks',
  data() {
    return {
      works: [],
      loading: false,
      searchKeyword: '',
      filterCategory: '',
      currentPage: 1,
      pageSize: 10,
      total: 0,
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="60" viewBox="0 0 80 60"%3E%3Crect fill="%231e293b" width="80" height="60"/%3E%3C/svg%3E'
    }
  },
  computed: {
    ...mapState('categories', {
      categories: 'list'
    })
  },
  created() {
    this.fetchCategories()
    this.loadWorks()
  },
  methods: {
    ...mapActions('categories', ['fetchCategories']),
    
    async loadWorks() {
      this.loading = true
      try {
        const res = await api.works.getList({
          page: this.currentPage,
          pageSize: this.pageSize,
          keyword: this.searchKeyword,
          category: this.filterCategory
        })
        this.works = res.data.list
        this.total = res.data.total
      } catch (error) {
        this.$message.error('加载作品列表失败')
      } finally {
        this.loading = false
      }
    },
    
    handleSearch() {
      this.currentPage = 1
      this.loadWorks()
    },
    
    handleFilter() {
      this.currentPage = 1
      this.loadWorks()
    },
    
    handlePageChange(page) {
      this.currentPage = page
      this.loadWorks()
    },
    
    viewWork(id) {
      window.open(`/work/${id}`, '_blank')
    },
    
    editWork(id) {
      this.$router.push(`/admin/works/${id}/edit`)
    },
    
    deleteWork(work) {
      this.$confirm(`确定要删除作品「${work.title}」吗？`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await api.works.delete(work._id)
          this.$message.success('删除成功')
          this.loadWorks()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => {})
    },
    
    getCategoryName(categoryId) {
      const cat = this.categories.find(c => c._id === categoryId)
      return cat ? cat.name : '未知分类'
    },
    
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss" scoped>
.admin-works {
  
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-xl);
  
  h1 {
    font-size: 24px;
    font-weight: 600;
  }
}

.filter-bar {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-lg);
  
  ::v-deep .el-input__inner,
  ::v-deep .el-select .el-input__inner {
    background: var(--bg-secondary);
    border-color: var(--border-color);
    color: var(--text-primary);
    
    &::placeholder {
      color: var(--text-muted);
    }
  }
}

.works-table {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  overflow: hidden;
  
  ::v-deep .el-table {
    background: transparent;
    
    th, td {
      background: transparent;
      border-color: var(--border-color);
    }
    
    th {
      background: var(--bg-secondary);
      color: var(--text-primary);
      font-weight: 500;
    }
    
    td {
      color: var(--text-secondary);
    }
    
    tr:hover td {
      background: var(--bg-secondary);
    }
    
    &::before {
      display: none;
    }
  }
}

.cover-thumb {
  width: 60px;
  height: 40px;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

.title-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  
  .title {
    font-weight: 500;
    color: var(--text-primary);
  }
  
  .desc {
    font-size: 12px;
    color: var(--text-muted);
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.stats-cell {
  display: flex;
  gap: var(--spacing-md);
  font-size: 13px;
  
  i {
    margin-right: 4px;
  }
}

.text-muted {
  color: var(--text-muted);
  font-size: 13px;
}

.danger-btn {
  color: var(--error-color) !important;
}

.pagination {
  padding: var(--spacing-lg);
  display: flex;
  justify-content: flex-end;
  
  ::v-deep .el-pagination {
    button, .el-pager li {
      background: var(--bg-secondary);
      color: var(--text-secondary);
      
      &:hover {
        color: var(--primary-color);
      }
      
      &.active {
        background: var(--primary-color);
        color: white;
      }
    }
  }
}
</style>

