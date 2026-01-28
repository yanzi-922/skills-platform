<template>
  <div class="work-edit" :class="{ 'is-upload': isUploadRoute }">
    <div :class="isUploadRoute ? 'container' : ''">
      <div class="page-header">
        <button class="back-btn" @click="$router.back()">
          <i class="el-icon-arrow-left"></i>
          返回
        </button>
        <h1>{{ isEdit ? '编辑作品' : '创建作品' }}</h1>
      </div>
      
      <el-form 
        ref="workForm" 
        :model="form" 
        :rules="rules" 
        label-width="100px"
        class="work-form"
      >
      <div class="form-section">
        <h2>基本信息</h2>
        
        <el-form-item label="作品标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入作品标题" />
        </el-form-item>
        
        <el-form-item label="作品描述" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="4"
            placeholder="请输入作品描述"
          />
        </el-form-item>
        
        <el-form-item label="所属分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类">
            <el-option
              v-for="cat in categories"
              :key="cat._id"
              :label="cat.name"
              :value="cat._id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标签">
          <el-tag
            v-for="tag in form.tags"
            :key="tag"
            closable
            @close="removeTag(tag)"
            class="tag-item"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="tagInputVisible"
            ref="tagInput"
            v-model="tagInputValue"
            size="small"
            style="width: 100px"
            @keyup.enter.native="addTag"
            @blur="addTag"
          />
          <el-button 
            v-else 
            size="small" 
            @click="showTagInput"
          >
            + 添加标签
          </el-button>
        </el-form-item>
      </div>
      
      <div class="form-section">
        <h2>媒体文件</h2>
        
        <el-form-item label="封面图">
          <el-upload
            ref="coverUpload"
            class="cover-uploader"
            action=""
            :headers="uploadHeaders"
            :show-file-list="false"
            :http-request="customUploadRequest"
            :on-success="handleCoverSuccess"
            :on-error="handleCoverError"
            :before-upload="beforeCoverUpload"
            accept="image/*"
          >
            <img v-if="form.coverImage" :src="form.coverImage" class="cover-preview" />
            <div v-else class="upload-placeholder">
              <i class="el-icon-plus"></i>
              <span>上传封面</span>
            </div>
          </el-upload>
          <div class="cover-actions">
            <el-button
              v-if="form.coverImage"
              size="mini"
              type="danger"
              plain
              @click="removeCover"
            >
              移除封面
            </el-button>
            <span v-if="coverUploadError" class="cover-error">
              {{ coverUploadError }}
              <el-button size="mini" type="text" @click="clearCoverError">清除</el-button>
            </span>
          </div>
        </el-form-item>
        
        <el-form-item label="作品文件" prop="files" required>
          <el-upload
            class="files-uploader"
            action=""
            :headers="uploadHeaders"
            :file-list="fileList"
            :http-request="customUploadRequest"
            :on-success="handleWorkFileSuccess"
            :on-error="handleUploadError"
            :on-remove="handleWorkFileRemove"
            :before-upload="beforeWorkFileUpload"
            accept=".md,.pdf,.zip"
          >
            <el-button size="small" type="primary">
              <i class="el-icon-upload"></i> 上传作品文件
            </el-button>
            <div slot="tip" class="el-upload__tip">
              仅支持 .md / .pdf / .zip
            </div>
          </el-upload>
        </el-form-item>
      </div>
      
      <div class="form-actions">
        <el-button @click="$router.back()">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">
          {{ saving ? '保存中...' : '保存' }}
        </el-button>
      </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import api from '@/api'
import { mapState, mapActions } from 'vuex'

export default {
  name: 'WorkEdit',
  data() {
    return {
      form: {
        title: '',
        description: '',
        category: '',
        tags: [],
        coverImage: '',
        files: []
      },
      rules: {
        title: [
          { required: true, message: '请输入作品标题', trigger: 'blur' },
          { max: 100, message: '标题不能超过100个字符', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入作品描述', trigger: 'blur' }
        ],
        category: [
          { required: true, message: '请选择分类', trigger: 'change' }
        ],
        files: [
          {
            validator: (rule, value, callback) => {
              const files = Array.isArray(this.form.files) ? this.form.files : []
              if (!files.length) return callback(new Error('请至少上传一个作品文件'))
              callback()
            },
            trigger: 'change'
          }
        ]
      },
      tagInputVisible: false,
      tagInputValue: '',
      fileList: [],
      saving: false,
      coverUploadError: ''
    }
  },
  computed: {
    ...mapState('categories', {
      categories: 'list'
    }),
    isEdit() {
      return !!this.$route.params.id
    },
    isUploadRoute() {
      return this.$route.path === '/upload'
    },
    uploadHeaders() {
      return {
        Authorization: `Bearer ${localStorage.getItem('auth_token') || localStorage.getItem('admin_token')}`
      }
    }
  },
  created() {
    this.fetchCategories()
    if (this.isEdit) {
      this.loadWork()
    }
  },
  methods: {
    ...mapActions('categories', ['fetchCategories']),
    
    async loadWork() {
      try {
        const res = await api.works.getDetail(this.$route.params.id)
        const work = res.data
        this.form = {
          title: work.title,
          description: work.description,
          category: work.category,
          tags: work.tags || [],
          coverImage: work.coverImage,
          files: work.files || []
        }
        
        // 设置文件列表（作品文件）
        this.fileList = (this.form.files || []).map((f, index) => ({
          name: f.name || `file-${index + 1}`,
          url: f.url
        }))
      } catch (error) {
        this.$message.error('加载作品失败')
        this.$router.back()
      }
    },
    
    showTagInput() {
      this.tagInputVisible = true
      this.$nextTick(() => {
        this.$refs.tagInput.$refs.input.focus()
      })
    },
    
    addTag() {
      const tag = this.tagInputValue.trim()
      if (tag && !this.form.tags.includes(tag)) {
        this.form.tags.push(tag)
      }
      this.tagInputVisible = false
      this.tagInputValue = ''
    },
    
    removeTag(tag) {
      this.form.tags = this.form.tags.filter(t => t !== tag)
    },
    
    beforeCoverUpload(file) {
      const isImage = file.type.startsWith('image/')
      const isLt10M = file.size / 1024 / 1024 < 10
      
      if (!isImage) {
        this.$message.error('只能上传图片文件')
        return false
      }
      if (!isLt10M) {
        this.$message.error('图片大小不能超过 10MB')
        return false
      }
      return true
    },
    beforeWorkFileUpload(file) {
      const name = String(file.name || '').toLowerCase()
      const ok = name.endsWith('.md') || name.endsWith('.pdf') || name.endsWith('.zip')
      if (!ok) {
        this.$message.error('仅支持上传 .md / .pdf / .zip 文件')
        return false
      }
      return true
    },
    
    handleCoverSuccess(res) {
      const url = res?.data?.url
      if (!url) {
        this.coverUploadError = '封面上传失败：接口未返回地址'
        this.$message.error(this.coverUploadError)
        this.resetCoverUploader()
        return
      }
      this.form.coverImage = url
      this.coverUploadError = ''
      this.resetCoverUploader()
    },
    
    handleWorkFileSuccess(res, file) {
      const url = res?.data?.url
      if (!url) return
      const item = {
        url,
        name: file?.name || '',
        mimetype: file?.raw?.type || file?.type || '',
        size: file?.raw?.size || file?.size || 0
      }
      this.form.files.push(item)
      // 触发表单校验：让“必填”提示及时消失
      this.$nextTick(() => {
        this.$refs.workForm?.validateField?.('files')
      })
    },

    handleWorkFileRemove(file, fileList) {
      // ElementUI 的 fileList 里，已上传项的 url 在 file.url 或 file.response.data.url
      const mapped = fileList
        .map(f => ({
          url: f.url || (f.response && f.response.data && f.response.data.url) || '',
          name: f.name || '',
          mimetype: f.raw?.type || f.type || '',
          size: f.raw?.size || f.size || 0
        }))
        .filter(x => x.url)
      this.form.files = mapped
      this.$nextTick(() => {
        this.$refs.workForm?.validateField?.('files')
      })
    },

    customUploadRequest(options) {
      // 统一走 axios 实例，确保带上 admin_token，并能在 401 时跳转登录
      const { file, onProgress, onSuccess, onError } = options
      api.upload.file(file, (percent) => {
        if (onProgress) onProgress({ percent })
      })
        .then((res) => {
          // 统一响应结构：{ data: { url } }
          const url = res?.data?.url || res?.url
          if (!url) {
            const err = new Error('接口未返回文件地址')
            err.response = { data: { message: '接口未返回文件地址' } }
            throw err
          }
          if (onSuccess) onSuccess({ data: { url } })
        })
        .catch((err) => {
          if (onError) onError(err)
        })
    },

    handleCoverError(err) {
      const msg = this.getUploadErrorMessage(err)
      this.coverUploadError = msg
      this.$message.error(msg)
      this.resetCoverUploader()
    },

    handleUploadError(err) {
      const msg = this.getUploadErrorMessage(err)
      this.$message.error(msg)
    },

    getUploadErrorMessage(err) {
      // axios error
      const status = err?.response?.status
      const serverMsg = err?.response?.data?.message
      if (status === 401) return '登录已过期，请重新登录后再上传'
      if (status === 403) return '没有权限上传（请使用管理员账号登录）'
      return serverMsg || err?.message || '上传失败，请检查网络或登录状态'
    },

    resetCoverUploader() {
      // 关键：上传失败后清理内部文件，允许继续选择同一个文件重新上传
      this.$nextTick(() => {
        if (this.$refs.coverUpload && this.$refs.coverUpload.clearFiles) {
          this.$refs.coverUpload.clearFiles()
        }
        // 额外清理 native file input，保证选择“同一个文件”也会触发 change
        const input = this.$refs.coverUpload?.$el?.querySelector?.('input[type="file"]')
        if (input) input.value = ''
      })
    },

    removeCover() {
      this.form.coverImage = ''
      this.coverUploadError = ''
      this.resetCoverUploader()
    },

    clearCoverError() {
      this.coverUploadError = ''
      this.resetCoverUploader()
    },
    
    handleSubmit() {
      this.$refs.workForm.validate(async (valid) => {
        if (!valid) return
        
        this.saving = true
        try {
          if (this.isEdit) {
            await api.works.update(this.$route.params.id, this.form)
            this.$message.success('更新成功')
            if (this.isUploadRoute) {
              this.$router.push(`/work/${this.$route.params.id}`)
              return
            }
          } else {
            const res = await api.works.create(this.form)
            this.$message.success('创建成功')
            if (this.isUploadRoute) {
              const id = res?.data?._id
              if (id) {
                this.$router.push(`/work/${id}`)
              } else {
                this.$router.push('/')
              }
              return
            }
          }
          this.$router.push('/admin/works')
        } catch (error) {
          this.$message.error(this.isEdit ? '更新失败' : '创建失败')
        } finally {
          this.saving = false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
/* /upload 页面：宽度与作品详情页一致（复用全局 .container） */
.work-edit.is-upload {
  min-height: 100vh;
  padding: var(--spacing-lg) 0 var(--spacing-2xl);
}

.page-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-xl);
  
  h1 {
    font-size: 24px;
    font-weight: 600;
  }
}

.back-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  
  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
}

.work-form {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: var(--spacing-xl);
}

.form-section {
  margin-bottom: var(--spacing-xl);
  
  h2 {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: var(--spacing-lg);
    padding-bottom: var(--spacing-md);
    border-bottom: 1px solid var(--border-color);
  }
}

::v-deep .el-form-item__label {
  color: var(--text-secondary);
}

::v-deep .el-input__inner,
::v-deep .el-textarea__inner,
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

.tag-item {
  margin-right: var(--spacing-sm);
  margin-bottom: var(--spacing-sm);
}

.cover-uploader {
  ::v-deep .el-upload {
    width: 200px;
    height: 150px;
    border: 2px dashed var(--border-color);
    border-radius: var(--radius-md);
    cursor: pointer;
    overflow: hidden;
    transition: border-color var(--transition-fast);
    
    &:hover {
      border-color: var(--primary-color);
    }
  }
  
  .cover-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .upload-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
    
    i {
      font-size: 32px;
      margin-bottom: var(--spacing-sm);
    }
  }
}

.cover-actions {
  margin-top: var(--spacing-sm);
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-wrap: wrap;
}

.cover-error {
  font-size: 12px;
  color: var(--error-color);
}

.files-uploader {
  .el-upload__tip {
    color: var(--text-muted);
    font-size: 12px;
  }

  ::v-deep .el-upload-list__item-name {
    color: var(--text-secondary);
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
  padding-top: var(--spacing-xl);
  border-top: 1px solid var(--border-color);
}
</style>

