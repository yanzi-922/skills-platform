<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <div class="sidebar-header">
        <router-link to="/" class="logo">
          <span class="logo-icon">✦</span>
          <span v-if="!sidebarCollapsed" class="logo-text">Skills</span>
        </router-link>
      </div>
      
      <nav class="sidebar-nav">
        <router-link 
          to="/admin/works" 
          class="nav-item"
          :class="{ active: $route.path.includes('/admin/works') }"
        >
          <i class="el-icon-picture-outline"></i>
          <span v-if="!sidebarCollapsed">作品管理</span>
        </router-link>
        <router-link 
          to="/admin/categories" 
          class="nav-item"
          :class="{ active: $route.path === '/admin/categories' }"
        >
          <i class="el-icon-folder"></i>
          <span v-if="!sidebarCollapsed">分类管理</span>
        </router-link>
      </nav>
      
      <div class="sidebar-footer">
        <button class="nav-item" @click="handleLogout">
          <i class="el-icon-switch-button"></i>
          <span v-if="!sidebarCollapsed">退出登录</span>
        </button>
      </div>
    </aside>
    
    <!-- 主内容区 -->
    <div class="admin-main">
      <!-- 顶部栏 -->
      <header class="admin-header">
        <button class="toggle-btn" @click="sidebarCollapsed = !sidebarCollapsed">
          <i :class="sidebarCollapsed ? 'el-icon-s-unfold' : 'el-icon-s-fold'"></i>
        </button>
        
        <div class="header-right">
          <router-link to="/" target="_blank" class="preview-link">
            <i class="el-icon-view"></i>
            <span>预览网站</span>
          </router-link>
        </div>
      </header>
      
      <!-- 内容区 -->
      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'AdminLayout',
  data() {
    return {
      sidebarCollapsed: false
    }
  },
  methods: {
    ...mapActions('admin', ['logout']),
    
    handleLogout() {
      this.$confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.logout()
        this.$router.push('/admin/login')
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-primary);
}

// Sidebar
.admin-sidebar {
  width: 240px;
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: width var(--transition-normal);
  
  &.collapsed {
    width: 72px;
  }
}

.sidebar-header {
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--border-color);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  text-decoration: none;
  
  .logo-icon {
    font-size: 24px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .logo-text {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-primary);
  }
}

.sidebar-nav {
  flex: 1;
  padding: var(--spacing-md);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 14px;
  text-decoration: none;
  cursor: pointer;
  transition: all var(--transition-fast);
  background: none;
  border: none;
  width: 100%;
  text-align: left;
  
  &:hover,
  &.active {
    background: var(--bg-tertiary);
    color: var(--primary-color);
  }
  
  i {
    font-size: 18px;
    flex-shrink: 0;
  }
}

.sidebar-footer {
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

// Main Content
.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.admin-header {
  height: 64px;
  padding: 0 var(--spacing-lg);
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toggle-btn {
  padding: var(--spacing-sm);
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 20px;
  cursor: pointer;
  
  &:hover {
    color: var(--primary-color);
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.preview-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  font-size: 13px;
  text-decoration: none;
  transition: all var(--transition-fast);
  
  &:hover {
    background: var(--primary-color);
    color: white;
  }
}

.admin-content {
  flex: 1;
  padding: var(--spacing-xl);
  overflow-y: auto;
}
</style>

