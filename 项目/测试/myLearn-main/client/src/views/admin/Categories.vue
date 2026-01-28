<template>
  <div class="admin-categories">
    <div class="page-header">
      <h1>分类管理</h1>
      <el-button type="primary" @click="openDialog()">
        <i class="el-icon-plus"></i>
        添加分类
      </el-button>
    </div>
    
    <!-- 分类列表 -->
    <div class="categories-table">
      <el-table
        v-loading="loading"
        :data="categories"
        style="width: 100%"
      >
        <el-table-column prop="name" label="分类名称" width="200">
          <template slot-scope="scope">
            <div class="name-cell">
              <span v-if="scope.row.icon" class="icon">{{ scope.row.icon }}</span>
              <span>{{ scope.row.name }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="description" label="描述" min-width="300">
          <template slot-scope="scope">
            {{ scope.row.description || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column prop="order" label="排序" width="100">
          <template slot-scope="scope">
            {{ scope.row.order || 0 }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button 
              type="text" 
              size="small"
              @click="openDialog(scope.row)"
            >
              编辑
            </el-button>
            <el-button 
              type="text" 
              size="small"
              class="danger-btn"
              @click="deleteCategory(scope.row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 编辑对话框 -->
    <el-dialog
      :title="editingCategory ? '编辑分类' : '添加分类'"
      :visible.sync="dialogVisible"
      width="500px"
      custom-class="category-dialog"
    >
      <el-form 
        ref="categoryForm" 
        :model="form" 
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入分类名称" />
        </el-form-item>
        
        <el-form-item label="图标">
          <el-input v-model="form.icon" placeholder="可选，输入 emoji 图标" />
        </el-form-item>
        
        <el-form-item label="描述">
          <el-input 
            v-model="form.description" 
            type="textarea"
            :rows="3"
            placeholder="请输入分类描述"
          />
        </el-form-item>
        
        <el-form-item label="排序">
          <el-input-number v-model="form.order" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">
          {{ saving ? '保存中...' : '保存' }}
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import api from '@/api'
import { mapState, mapActions } from 'vuex'

export default {
  name: 'AdminCategories',
  data() {
    return {
      loading: false,
      dialogVisible: false,
      editingCategory: null,
      form: {
        name: '',
        icon: '',
        description: '',
        order: 0
      },
      rules: {
        name: [
          { required: true, message: '请输入分类名称', trigger: 'blur' },
          { max: 20, message: '名称不能超过20个字符', trigger: 'blur' }
        ]
      },
      saving: false
    }
  },
  computed: {
    ...mapState('categories', {
      categories: 'list'
    })
  },
  created() {
    this.loadCategories()
  },
  methods: {
    ...mapActions('categories', ['fetchCategories']),
    
    async loadCategories() {
      this.loading = true
      try {
        await this.fetchCategories()
      } finally {
        this.loading = false
      }
    },
    
    openDialog(category = null) {
      this.editingCategory = category
      if (category) {
        this.form = {
          name: category.name,
          icon: category.icon || '',
          description: category.description || '',
          order: category.order || 0
        }
      } else {
        this.form = {
          name: '',
          icon: '',
          description: '',
          order: 0
        }
      }
      this.dialogVisible = true
    },
    
    handleSubmit() {
      this.$refs.categoryForm.validate(async (valid) => {
        if (!valid) return
        
        this.saving = true
        try {
          if (this.editingCategory) {
            await api.categories.update(this.editingCategory._id, this.form)
            this.$message.success('更新成功')
          } else {
            await api.categories.create(this.form)
            this.$message.success('创建成功')
          }
          this.dialogVisible = false
          this.loadCategories()
        } catch (error) {
          this.$message.error(this.editingCategory ? '更新失败' : '创建失败')
        } finally {
          this.saving = false
        }
      })
    },
    
    deleteCategory(category) {
      this.$confirm(`确定要删除分类「${category.name}」吗？该分类下的作品将变为未分类状态。`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await api.categories.delete(category._id)
          this.$message.success('删除成功')
          this.loadCategories()
        } catch (error) {
          this.$message.error('删除失败')
        }
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.admin-categories {
  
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

.categories-table {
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

.name-cell {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  
  .icon {
    font-size: 18px;
  }
}

.danger-btn {
  color: var(--error-color) !important;
}

::v-deep .category-dialog {
  background: var(--bg-card);
  
  .el-dialog__header {
    border-bottom: 1px solid var(--border-color);
  }
  
  .el-dialog__title {
    color: var(--text-primary);
  }
  
  .el-dialog__body {
    padding: var(--spacing-xl);
  }
  
  .el-form-item__label {
    color: var(--text-secondary);
  }
  
  .el-input__inner,
  .el-textarea__inner {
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
</style>

