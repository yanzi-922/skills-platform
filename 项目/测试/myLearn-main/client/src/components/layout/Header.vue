<template>
  <header class="header">
    <div class="header-container">
      <!-- Logo -->
      <router-link to="/" class="logo">
        <span class="logo-icon">✦</span>
        <span class="logo-text">Skills</span>
      </router-link>
      
      <!-- 导航 -->
      <nav class="nav">
        <router-link to="/" class="nav-item" exact>
          <i class="el-icon-s-home"></i>
          <span>首页</span>
        </router-link>
        <button
          class="nav-item upload-entry"
          type="button"
          title="上传作品"
          @click="goUpload"
        >
          <i class="el-icon-upload2"></i>
          <span>上传</span>
        </button>
        <router-link
          v-if="isUser"
          to="/favorites"
          class="nav-item"
          title="我的收藏"
        >
          <i class="el-icon-star-on"></i>
          <span>收藏</span>
        </router-link>
        <el-dropdown trigger="click" @command="handleCategorySelect">
          <span class="nav-item">
            <i class="el-icon-menu"></i>
            <span>分类</span>
            <i class="el-icon-arrow-down"></i>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item 
              v-for="cat in categories" 
              :key="cat._id" 
              :command="cat._id"
            >
              {{ cat.name }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </nav>
      
      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索作品..."
          prefix-icon="el-icon-search"
          clearable
          @keyup.enter.native="handleSearch"
          @clear="handleSearch"
        />
      </div>

      <!-- 账号入口（PC） -->
      <div class="auth-box">
        <template v-if="isUser">
          <span class="auth-user">
            <i class="el-icon-user"></i>
            {{ displayName }}
          </span>
          <button class="auth-btn" @click="logoutUser">退出</button>
        </template>
        <template v-else>
          <button class="auth-link auth-link-btn" type="button" @click="goLogin">登录</button>
          <button class="auth-link auth-link-btn" type="button" @click="goRegister">注册</button>
        </template>
      </div>
      
      <!-- 移动端菜单按钮 -->
      <button class="mobile-menu-btn" @click="showMobileMenu = !showMobileMenu">
        <i :class="showMobileMenu ? 'el-icon-close' : 'el-icon-s-unfold'"></i>
      </button>
    </div>
    
    <!-- 移动端菜单 -->
    <transition name="slide-down">
      <div v-if="showMobileMenu" class="mobile-menu">
        <div class="mobile-auth">
          <template v-if="isUser">
            <div class="mobile-user">
              <i class="el-icon-user"></i>
              <span>{{ displayName }}</span>
            </div>
            <button class="mobile-logout" @click="logoutUser">退出登录</button>
          </template>
          <template v-else>
            <router-link to="/login" class="mobile-nav-item" @click.native="showMobileMenu = false">
              <i class="el-icon-user"></i> 登录
            </router-link>
            <router-link to="/register" class="mobile-nav-item" @click.native="showMobileMenu = false">
              <i class="el-icon-edit"></i> 注册
            </router-link>
          </template>
        </div>
        <router-link to="/" class="mobile-nav-item" @click.native="showMobileMenu = false">
          <i class="el-icon-s-home"></i> 首页
        </router-link>
        <button
          class="mobile-nav-item mobile-btn"
          type="button"
          @click="goUpload"
        >
          <i class="el-icon-upload2"></i> 上传作品
        </button>
        <router-link
          v-if="isUser"
          to="/favorites"
          class="mobile-nav-item"
          @click.native="showMobileMenu = false"
        >
          <i class="el-icon-star-on"></i> 我的收藏
        </router-link>
        <div class="mobile-nav-group">
          <div class="mobile-nav-title">分类</div>
          <router-link 
            v-for="cat in categories" 
            :key="cat._id"
            :to="`/category/${cat._id}`" 
            class="mobile-nav-item"
            @click.native="showMobileMenu = false"
          >
            {{ cat.name }}
          </router-link>
        </div>
        <div class="mobile-search">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索作品..."
            prefix-icon="el-icon-search"
            @keyup.enter.native="handleMobileSearch"
          />
        </div>
      </div>
    </transition>
  </header>
</template>

<script>
import { mapState, mapActions } from 'vuex'
import { getAuthRole, decodeJwt, getAuthToken } from '@/utils/jwt'

export default {
  name: 'Header',
  data() {
    return {
      searchKeyword: '',
      showMobileMenu: false
    }
  },
  computed: {
    ...mapState('categories', ['list']),
    categories() {
      return this.list
    },
    role() {
      return getAuthRole()
    },
    isAdmin() {
      return this.role === 'admin'
    },
    isUser() {
      return this.role === 'user'
    },
    displayName() {
      const payload = decodeJwt(getAuthToken())
      return payload?.username || '用户'
    }
  },
  created() {
    this.fetchCategories()
  },
  methods: {
    ...mapActions('categories', ['fetchCategories']),
    ...mapActions('user', ['logout']),
    goUpload() {
      // 上传入口：必须登录（普通用户/管理员均可）
      this.showMobileMenu = false
      const token = getAuthToken()
      if (!token) {
        this.$message.info('请先登录后再上传')
        this.$router.push({ path: '/login', query: { redirect: '/upload' } })
        return
      }
      this.$router.push('/upload')
    },
    goLogin() {
      this.$router.push('/login')
    },
    goRegister() {
      this.$router.push('/register')
    },
    handleCategorySelect(categoryId) {
      this.$router.push(`/category/${categoryId}`)
    },
    handleSearch() {
      if (this.searchKeyword.trim()) {
        this.$router.push({
          path: '/search',
          query: { q: this.searchKeyword.trim() }
        })
      } else {
        this.$router.push('/')
      }
    },
    handleMobileSearch() {
      this.handleSearch()
      this.showMobileMenu = false
    },
    logoutUser() {
      this.logout()
      this.$message.success('已退出登录')
      this.showMobileMenu = false
    }
  }
}
</script>

<style lang="scss" scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-color);
}

.header-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
  height: 72px;
  display: flex;
  align-items: center;
  gap: var(--spacing-xl);
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  text-decoration: none;
  
  &-icon {
    font-size: 28px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  &-text {
    background: linear-gradient(135deg, var(--text-primary), var(--primary-light));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}

.nav {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  
  @media (max-width: 768px) {
    display: none;
  }
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm) var(--spacing-md);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 500;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
  text-decoration: none;
  
  &:hover,
  &.router-link-active {
    color: var(--primary-color);
    background: rgba(99, 102, 241, 0.1);
  }
  
  i {
    font-size: 16px;
  }
}

.upload-entry {
  border: 1px solid rgba(99, 102, 241, 0.35);
  background: transparent;
  border-radius: var(--radius-md);
}

.search-box {
  flex: 1;
  max-width: 400px;
  margin-left: auto;
  
  @media (max-width: 768px) {
    display: none;
  }
  
  ::v-deep .el-input__inner {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    color: var(--text-primary);
    border-radius: var(--radius-lg);
    
    &::placeholder {
      color: var(--text-muted);
    }
    
    &:focus {
      border-color: var(--primary-color);
      box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
    }
  }
  
  ::v-deep .el-input__prefix {
    color: var(--text-muted);
  }
}

.auth-box {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);

  @media (max-width: 768px) {
    display: none;
  }
}

.auth-link {
  font-size: 14px;
  color: var(--text-secondary);
  text-decoration: none;

  &:hover {
    color: var(--primary-color);
  }
}

.auth-link-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
}

.auth-user {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--text-secondary);
}

.auth-btn {
  padding: 6px 10px;
  font-size: 13px;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  background: transparent;
  border-radius: var(--radius-md);
  cursor: pointer;
}

.mobile-menu-btn {
  display: none;
  padding: var(--spacing-sm);
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 24px;
  cursor: pointer;
  
  @media (max-width: 768px) {
    display: block;
    margin-left: auto;
  }
}

.mobile-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  padding: var(--spacing-lg);
}

.mobile-auth {
  padding-bottom: var(--spacing-md);
  margin-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.mobile-user {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  color: var(--text-primary);
}

.mobile-logout {
  margin: 0 var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  width: calc(100% - 32px);
  cursor: pointer;
}

.mobile-nav-item {
  display: block;
  padding: var(--spacing-md);
  color: var(--text-secondary);
  text-decoration: none;
  border-radius: var(--radius-md);
  
  &:hover {
    color: var(--primary-color);
    background: rgba(99, 102, 241, 0.1);
  }
}

.mobile-btn {
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
}

.mobile-nav-group {
  margin-top: var(--spacing-md);
  padding-top: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.mobile-nav-title {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.mobile-search {
  margin-top: var(--spacing-lg);
  
  ::v-deep .el-input__inner {
    background: var(--bg-tertiary);
    border: 1px solid var(--border-color);
    color: var(--text-primary);
    
    &::placeholder {
      color: var(--text-muted);
    }
  }
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
}

.slide-down-enter,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>

