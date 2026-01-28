<template>
  <div class="work-detail">
    <div v-if="loading" class="loading-state">
      <i class="el-icon-loading"></i>
      <span>加载中...</span>
    </div>
    
    <template v-else-if="work">
      <div class="container">
        <!-- 返回按钮 -->
        <button class="back-btn" @click="$router.back()">
          <i class="el-icon-arrow-left"></i>
          返回
        </button>
        
        <div class="detail-layout">
          <!-- 主内容区 -->
          <main class="detail-main">
            <!-- 媒体展示 -->
            <div class="media-section">
              <!-- 作品文件 -->
              <div v-if="work.files && work.files.length" class="files">
                <h3 class="files-title">作品文件</h3>
                <div class="files-list">
                  <a
                    v-for="(f, index) in work.files"
                    :key="f.url || index"
                    class="file-link"
                    :href="f.url"
                    target="_blank"
                    rel="noopener"
                    download
                  >
                    <i class="el-icon-document"></i>
                    <span class="file-name">{{ f.name || getNameFromUrl(f.url) }}</span>
                    <span class="file-ext">{{ getExtFromUrl(f.url) }}</span>
                  </a>
                </div>
              </div>

              <!-- 图片画廊 -->
              <div v-if="work.images && work.images.length" class="gallery">
                <div 
                  v-for="(img, index) in work.images" 
                  :key="'img-' + index"
                  class="gallery-item"
                  @click="openLightbox(index)"
                >
                  <img :src="img" :alt="`${work.title} - 图片${index + 1}`" />
                  <button
                    class="download-btn"
                    title="下载图片"
                    @click.stop="downloadImage(img, index)"
                  >
                    <i class="el-icon-download"></i>
                  </button>
                </div>
              </div>
              
              <!-- 视频播放器 -->
              <div v-if="work.videos && work.videos.length" class="videos">
                <div 
                  v-for="(video, index) in work.videos" 
                  :key="'video-' + index"
                  class="video-item"
                >
                  <video 
                    controls 
                    :poster="work.coverImage"
                    preload="metadata"
                  >
                    <source :src="video" type="video/mp4" />
                    您的浏览器不支持视频播放
                  </video>
                  <div class="video-actions">
                    <button
                      class="btn btn-outline video-download"
                      type="button"
                      @click="downloadVideo(video, index)"
                    >
                      <i class="el-icon-download"></i>
                      <span>下载视频</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- 作品信息 -->
            <div class="work-info">
              <h1 class="work-title">{{ work.title }}</h1>
              
              <div class="work-meta">
                <span class="meta-item">
                  <i class="el-icon-time"></i>
                  {{ formatDate(work.createdAt) }}
                </span>
                <span class="meta-item">
                  <i class="el-icon-view"></i>
                  {{ work.views || 0 }} 次浏览
                </span>
              </div>
              
              <!-- 标签 -->
              <div v-if="work.tags && work.tags.length" class="work-tags">
                <span 
                  v-for="tag in work.tags" 
                  :key="tag" 
                  class="tag"
                  @click="searchByTag(tag)"
                >
                  #{{ tag }}
                </span>
              </div>
              
              <!-- 描述 -->
              <div class="work-description">
                <p>{{ work.description }}</p>
              </div>
              
              <!-- 互动按钮 -->
              <div class="work-actions">
                <button 
                  class="btn action-btn"
                  :class="{ liked: userState.liked }"
                  @click="handleLike"
                >
                  <i :class="userState.liked ? 'el-icon-star-on' : 'el-icon-star-off'"></i>
                  <span>{{ work.likes || 0 }}</span>
                </button>
                <button
                  class="btn action-btn"
                  :class="{ liked: userState.favorited }"
                  @click="toggleFavorite"
                >
                  <i :class="userState.favorited ? 'el-icon-collection' : 'el-icon-collection-tag'"></i>
                  <span>{{ userState.favorited ? '已收藏' : '收藏' }}</span>
                </button>
                <button class="btn action-btn" @click="downloadWorkZip">
                  <i class="el-icon-folder"></i>
                  <span>下载作品</span>
                </button>
                <button
                  v-if="canDeleteWork"
                  class="btn action-btn danger"
                  @click="deleteWork"
                >
                  <i class="el-icon-delete"></i>
                  <span>删除</span>
                </button>
              </div>
            </div>
            
            <!-- 评论区 -->
            <div class="comments-section">
              <h2 class="section-title">
                评论 <span class="count">({{ comments.length }})</span>
              </h2>
              
              <!-- 评论表单 -->
              <div class="comment-form">
                <template v-if="isUser">
                  <el-input
                    v-model="commentForm.content"
                    type="textarea"
                    placeholder="写下你的评论..."
                    :rows="3"
                    maxlength="500"
                    show-word-limit
                  />
                  <button 
                    class="btn btn-primary submit-btn"
                    :disabled="!commentForm.content.trim() || submitting"
                    @click="submitComment"
                  >
                    {{ submitting ? '提交中...' : '发表评论' }}
                  </button>
                </template>
                <template v-else>
                  <div class="login-tip">
                    登录后才能发表评论、点赞、收藏
                    <router-link :to="{ path: '/login', query: { redirect: $route.fullPath } }">去登录</router-link>
                  </div>
                </template>
              </div>
              
              <!-- 评论列表 -->
              <div class="comment-list">
                <div 
                  v-for="comment in comments" 
                  :key="comment._id" 
                  class="comment-item"
                >
                  <div class="comment-avatar">
                    {{ getAvatarText(comment.nickname) }}
                  </div>
                  <div class="comment-content">
                    <div class="comment-header">
                      <span class="comment-author">
                        {{ comment.nickname || '匿名用户' }}
                      </span>
                      <span class="comment-time">
                        {{ formatDate(comment.createdAt) }}
                      </span>
                    </div>
                    <p class="comment-text">{{ comment.content }}</p>
                  </div>
                </div>
                
                <div v-if="!comments.length" class="empty-comments">
                  <i class="el-icon-chat-dot-round"></i>
                  <p>暂无评论，快来发表第一条评论吧！</p>
                </div>
              </div>
            </div>
          </main>
          
          <!-- 侧边栏 -->
          <aside class="detail-sidebar">
            <div class="sidebar-card">
              <h3>相关作品</h3>
              <p class="placeholder-text">更多精彩内容即将上线</p>
            </div>
          </aside>
        </div>
      </div>
    </template>
    
    <div v-else class="error-state">
      <i class="el-icon-warning-outline"></i>
      <p>作品不存在或已被删除</p>
      <router-link to="/" class="btn btn-primary">返回首页</router-link>
    </div>
    
    <!-- 图片灯箱 -->
    <el-dialog
      :visible.sync="lightboxVisible"
      :show-close="false"
      custom-class="lightbox-dialog"
      @close="lightboxIndex = 0"
    >
      <div class="lightbox-content" @click="lightboxVisible = false">
        <img 
          v-if="work && work.images" 
          :src="work.images[lightboxIndex]" 
          :alt="work.title"
        />
        <div class="lightbox-nav">
          <button 
            v-if="lightboxIndex > 0" 
            class="nav-btn prev"
            @click.stop="lightboxIndex--"
          >
            <i class="el-icon-arrow-left"></i>
          </button>
          <button 
            v-if="work && work.images && lightboxIndex < work.images.length - 1" 
            class="nav-btn next"
            @click.stop="lightboxIndex++"
          >
            <i class="el-icon-arrow-right"></i>
          </button>
        </div>
        <div class="lightbox-counter">
          {{ lightboxIndex + 1 }} / {{ work && work.images ? work.images.length : 0 }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import api from '@/api'
import { downloadByUrl } from '@/utils/download'
import { getAuthRole, decodeJwt, getAuthToken } from '@/utils/jwt'

export default {
  name: 'WorkDetail',
  data() {
    return {
      loading: true,
      comments: [],
      commentForm: {
        content: ''
      },
      submitting: false,
      userState: {
        liked: false,
        favorited: false
      },
      lightboxVisible: false,
      lightboxIndex: 0
    }
  },
  computed: {
    ...mapState('works', {
      work: 'detail'
    }),
    workId() {
      return this.$route.params.id
    },
    isUser() {
      return getAuthRole() === 'user'
    },
    auth() {
      return decodeJwt(getAuthToken()) || {}
    },
    canDeleteWork() {
      // 作品作者或管理员可删除
      if (getAuthRole() === 'admin') return true
      if (getAuthRole() === 'user') {
        const ownerId = this.work && this.work.ownerId
        return ownerId && this.auth.id && String(ownerId) === String(this.auth.id)
      }
      return false
    }
  },
  watch: {
    workId: {
      immediate: true,
      handler(newId) {
        if (newId) {
          this.loadData()
        }
      }
    }
  },
  methods: {
    getNameFromUrl(url) {
      try {
        const clean = String(url || '').split('?')[0].split('#')[0]
        return clean.substring(clean.lastIndexOf('/') + 1) || 'file'
      } catch (e) {
        return 'file'
      }
    },
    getExtFromUrl(url) {
      const name = this.getNameFromUrl(url)
      const i = name.lastIndexOf('.')
      return i >= 0 ? name.slice(i) : ''
    },
    ...mapActions('works', ['fetchWorkDetail', 'likeWork']),
    
    async loadData() {
      this.loading = true
      try {
        await this.fetchWorkDetail(this.workId)
        // 从详情接口带回用户态
        this.userState = this.work?.userState || { liked: false, favorited: false }
        await this.loadComments()
      } catch (error) {
        console.error('加载作品失败:', error)
      } finally {
        this.loading = false
      }
    },
    
    async loadComments() {
      try {
        const res = await api.comments.getList(this.workId)
        this.comments = res.data || []
      } catch (error) {
        console.error('加载评论失败:', error)
      }
    },
    
    async submitComment() {
      if (!this.isUser) {
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
        return
      }
      if (!this.commentForm.content.trim()) return
      
      this.submitting = true
      try {
        await api.comments.create(this.workId, {
          content: this.commentForm.content.trim()
        })
        this.commentForm.content = ''
        this.$message.success('评论发表成功')
        await this.loadComments()
      } catch (error) {
        this.$message.error(error.response?.data?.message || '评论发表失败')
      } finally {
        this.submitting = false
      }
    },
    
    async handleLike() {
      if (!this.isUser) {
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
        return
      }
      try {
        const res = await this.likeWork(this.workId)
        this.userState.liked = !!res.liked
        this.$message.success(res.liked ? '点赞成功' : '已取消点赞')
      } catch (error) {
        this.$message.error(error.response?.data?.message || '点赞失败')
      }
    },

    async toggleFavorite() {
      if (!this.isUser) {
        this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
        return
      }
      try {
        const res = await api.works.favorite(this.workId)
        this.userState.favorited = !!res.data.favorited
        this.$message.success(res.data.favorited ? '已收藏' : '已取消收藏')
      } catch (e) {
        this.$message.error(e.response?.data?.message || '操作失败')
      }
    },
    
    searchByTag(tag) {
      this.$router.push({
        path: '/search',
        query: { tag }
      })
    },
    
    openLightbox(index) {
      this.lightboxIndex = index
      this.lightboxVisible = true
    },

    downloadImage(url, index) {
      const filename = `${this.work?.title || 'work'}-image-${index + 1}`
      downloadByUrl(url, filename)
    },

    downloadVideo(url, index) {
      const filename = `${this.work?.title || 'work'}-video-${index + 1}`
      downloadByUrl(url, filename)
    },

    downloadWorkZip() {
      // 后端会设置 Content-Disposition 为 attachment
      // 这里给一个 filename 提示（浏览器不一定使用该名字，以后端为准）
      const filename = `${this.work?.title || 'work'}.zip`
      downloadByUrl(`/api/works/${this.workId}/download`, filename)
    },

    async deleteWork() {
      try {
        await this.$confirm('确定删除该作品吗？删除后不可恢复。', '提示', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        })
      } catch (e) {
        return
      }

      try {
        await api.works.delete(this.workId)
        this.$message.success('删除成功')
        // 删除后回到管理列表更符合预期；如果不是从后台进入，也能正常回到首页
        this.$router.push(this.isAdmin ? '/admin/works' : '/')
      } catch (error) {
        this.$message.error(error.response?.data?.message || '删除失败')
      }
    },
    
    getAvatarText(nickname) {
      return (nickname || '匿')[0].toUpperCase()
    },
    
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hour = String(date.getHours()).padStart(2, '0')
      const minute = String(date.getMinutes()).padStart(2, '0')
      return `${year}-${month}-${day} ${hour}:${minute}`
    }
  }
}
</script>

<style lang="scss" scoped>
.work-detail {
  min-height: 100vh;
  padding: var(--spacing-lg) 0 var(--spacing-2xl);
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

.detail-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: var(--spacing-xl);
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

.detail-main {
  min-width: 0;
}

// Media Section
.media-section {
  margin-bottom: var(--spacing-xl);
}

.files {
  margin-bottom: var(--spacing-lg);
}

.files-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: var(--spacing-md);
}

.files-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--spacing-sm);
}

.file-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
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

  i {
    font-size: 18px;
    color: var(--primary-color);
  }
}

.file-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-ext {
  font-size: 12px;
  color: var(--text-muted);
}

.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-md);
}

.gallery-item {
  aspect-ratio: 1;
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  position: relative;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--transition-normal);
  }
  
  &:hover img {
    transform: scale(1.05);
  }
}

.download-btn {
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  opacity: 0;
  transform: translateY(4px);

  i {
    font-size: 16px;
  }

  .gallery-item:hover & {
    opacity: 1;
    transform: translateY(0);
  }

  &:hover {
    background: rgba(0, 0, 0, 0.7);
    border-color: rgba(99, 102, 241, 0.6);
  }
}

.videos {
  margin-top: var(--spacing-lg);
}

.video-item {
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--bg-secondary);
  
  video {
    width: 100%;
    display: block;
  }
  
  & + & {
    margin-top: var(--spacing-md);
  }
}

.video-actions {
  display: flex;
  justify-content: flex-end;
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.video-download {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-xs);
}

// Work Info
.work-info {
  padding: var(--spacing-xl);
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  margin-bottom: var(--spacing-xl);
}

.work-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: var(--spacing-md);
}

.work-meta {
  display: flex;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  font-size: 14px;
  color: var(--text-muted);
  
  i {
    font-size: 16px;
  }
}

.work-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
}

.tag {
  padding: 4px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  font-size: 13px;
  color: var(--primary-color);
  cursor: pointer;
  transition: all var(--transition-fast);
  
  &:hover {
    background: var(--primary-color);
    color: white;
  }
}

.work-description {
  padding: var(--spacing-lg);
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  margin-bottom: var(--spacing-lg);
  
  p {
    font-size: 15px;
    line-height: 1.8;
    color: var(--text-secondary);
    white-space: pre-wrap;
  }
}

.work-actions {
  display: flex;
  gap: var(--spacing-md);
}

.action-btn {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-lg);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 14px;
  cursor: pointer;
  transition: all var(--transition-fast);
  
  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
  
  &.liked {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: white;
  }
  
  i {
    font-size: 18px;
  }
}

.action-btn.danger {
  border-color: rgba(239, 68, 68, 0.4);
  color: rgba(239, 68, 68, 0.95);

  &:hover {
    border-color: rgba(239, 68, 68, 0.8);
    color: rgba(239, 68, 68, 1);
  }
}

// Comments Section
.comments-section {
  padding: var(--spacing-xl);
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: var(--spacing-lg);
  
  .count {
    font-weight: 400;
    color: var(--text-muted);
  }
}

.comment-form {
  margin-bottom: var(--spacing-xl);
  
  ::v-deep .el-input__inner,
  ::v-deep .el-textarea__inner {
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
  
  .submit-btn {
    margin-top: var(--spacing-md);
  }
}

.login-tip {
  font-size: 14px;
  color: var(--text-muted);
  padding: var(--spacing-md);
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
}

.comment-list {
  .comment-item {
    display: flex;
    gap: var(--spacing-md);
    padding: var(--spacing-lg) 0;
    border-bottom: 1px solid var(--border-color);
    
    &:last-child {
      border-bottom: none;
    }
  }
}

.comment-avatar {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
  border-radius: 50%;
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.comment-content {
  flex: 1;
  min-width: 0;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.comment-author {
  font-weight: 500;
  color: var(--text-primary);
}

.comment-time {
  font-size: 12px;
  color: var(--text-muted);
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-secondary);
  word-break: break-word;
}

.empty-comments {
  text-align: center;
  padding: var(--spacing-2xl);
  color: var(--text-muted);
  
  i {
    font-size: 48px;
    margin-bottom: var(--spacing-md);
  }
}

// Sidebar
.detail-sidebar {
  @media (max-width: 1024px) {
    display: none;
  }
}

.sidebar-card {
  padding: var(--spacing-lg);
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  
  h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: var(--spacing-md);
  }
  
  .placeholder-text {
    font-size: 14px;
    color: var(--text-muted);
  }
}

// Loading & Error States
.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  color: var(--text-muted);
  
  i {
    font-size: 48px;
    margin-bottom: var(--spacing-md);
  }
  
  p {
    font-size: 16px;
    margin-bottom: var(--spacing-lg);
  }
}

// Lightbox
::v-deep .lightbox-dialog {
  background: transparent;
  box-shadow: none;
  
  .el-dialog__header {
    display: none;
  }
  
  .el-dialog__body {
    padding: 0;
  }
}

.lightbox-content {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.95);
  cursor: pointer;
  
  img {
    max-width: 90vw;
    max-height: 90vh;
    object-fit: contain;
  }
}

.lightbox-nav {
  .nav-btn {
    position: fixed;
    top: 50%;
    transform: translateY(-50%);
    width: 48px;
    height: 48px;
    background: rgba(255, 255, 255, 0.1);
    border: none;
    border-radius: 50%;
    color: white;
    font-size: 24px;
    cursor: pointer;
    transition: background var(--transition-fast);
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    
    &.prev {
      left: var(--spacing-lg);
    }
    
    &.next {
      right: var(--spacing-lg);
    }
  }
}

.lightbox-counter {
  position: fixed;
  bottom: var(--spacing-lg);
  left: 50%;
  transform: translateX(-50%);
  padding: var(--spacing-sm) var(--spacing-lg);
  background: rgba(0, 0, 0, 0.6);
  border-radius: var(--radius-lg);
  color: white;
  font-size: 14px;
}
</style>

