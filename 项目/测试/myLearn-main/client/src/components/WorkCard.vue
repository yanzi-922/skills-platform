<template>
  <article class="work-card card" @click="goToDetail">
    <!-- 封面图 -->
    <div class="card-cover">
      <img 
        :src="work.coverImage || defaultCover" 
        :alt="work.title"
        loading="lazy"
      />
      <div v-if="work.videos && work.videos.length" class="video-badge">
        <i class="el-icon-video-play"></i>
      </div>
    </div>
    
    <!-- 内容 -->
    <div class="card-body">
      <h3 class="card-title">{{ work.title }}</h3>
      <p class="card-desc">{{ work.description }}</p>
      
      <!-- 标签 -->
      <div v-if="work.tags && work.tags.length" class="card-tags">
        <span 
          v-for="tag in displayTags" 
          :key="tag" 
          class="tag"
        >
          {{ tag }}
        </span>
        <span v-if="work.tags.length > 3" class="tag tag-more">
          +{{ work.tags.length - 3 }}
        </span>
      </div>
      
      <!-- 底部信息 -->
      <div class="card-footer">
        <div class="stat">
          <i class="el-icon-view"></i>
          <span>{{ formatNumber(work.views || 0) }}</span>
        </div>
        <div class="stat">
          <i class="el-icon-star-off"></i>
          <span>{{ formatNumber(work.likes || 0) }}</span>
        </div>
        <div class="stat">
          <i class="el-icon-download"></i>
          <span>{{ formatNumber(work.downloads || 0) }}</span>
        </div>
        <div class="date">
          {{ formatDate(work.createdAt) }}
        </div>
      </div>
    </div>
  </article>
</template>

<script>
export default {
  name: 'WorkCard',
  props: {
    work: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      defaultCover: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%231e293b" width="400" height="300"/%3E%3Ctext fill="%23475569" font-family="Arial" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E暂无图片%3C/text%3E%3C/svg%3E'
    }
  },
  computed: {
    displayTags() {
      return this.work.tags?.slice(0, 3) || []
    }
  },
  methods: {
    goToDetail() {
      this.$router.push(`/work/${this.work._id}`)
    },
    formatNumber(num) {
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w'
      }
      if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k'
      }
      return num
    },
    formatDate(dateStr) {
      if (!dateStr) return ''
      const date = new Date(dateStr)
      const now = new Date()
      const diff = now - date
      
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'
      
      return `${date.getMonth() + 1}月${date.getDate()}日`
    }
  }
}
</script>

<style lang="scss" scoped>
.work-card {
  cursor: pointer;
  overflow: hidden;
}

.card-cover {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: var(--bg-tertiary);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform var(--transition-slow);
  }
  
  .work-card:hover & img {
    transform: scale(1.05);
  }
}

.video-badge {
  position: absolute;
  top: var(--spacing-sm);
  right: var(--spacing-sm);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  color: white;
  font-size: 14px;
}

.card-body {
  padding: var(--spacing-lg);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: var(--spacing-md);
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-md);
}

.tag {
  padding: 2px 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-sm);
  font-size: 12px;
  color: var(--text-muted);
  
  &-more {
    background: var(--primary-color);
    color: white;
  }
}

.card-footer {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-muted);
  
  i {
    font-size: 14px;
  }
}

.date {
  margin-left: auto;
  font-size: 12px;
  color: var(--text-muted);
}
</style>

