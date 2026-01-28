<template>
  <div class="admin-login">
    <div class="login-card">
      <div class="login-header">
        <span class="logo-icon">✦</span>
        <h1>管理员登录</h1>
        <p>Skills 作品展示平台</p>
      </div>
      
      <el-form 
        ref="loginForm" 
        :model="form" 
        :rules="rules" 
        @submit.native.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="用户名"
            prefix-icon="el-icon-user"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            prefix-icon="el-icon-lock"
            show-password
          />
        </el-form-item>
        
        <el-form-item>
          <el-button 
            type="primary" 
            :loading="loading"
            native-type="submit"
            class="login-btn"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>
      
      <div class="login-footer">
        <router-link to="/">
          <i class="el-icon-arrow-left"></i>
          返回首页
        </router-link>
      </div>
    </div>
    
    <div class="bg-effects">
      <div class="glow glow-1"></div>
      <div class="glow glow-2"></div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'AdminLogin',
  data() {
    return {
      form: {
        username: '',
        password: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码至少6位', trigger: 'blur' }
        ]
      },
      loading: false
    }
  },
  methods: {
    ...mapActions('admin', ['login']),
    
    handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (!valid) return
        
        this.loading = true
        try {
          await this.login(this.form)
          this.$message.success('登录成功')
          this.$router.push('/admin/works')
        } catch (error) {
          this.$message.error(error.response?.data?.message || '登录失败')
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.admin-login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
  position: relative;
  overflow: hidden;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: var(--spacing-2xl);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
  
  .logo-icon {
    display: inline-block;
    font-size: 40px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: var(--spacing-md);
  }
  
  h1 {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: var(--spacing-xs);
  }
  
  p {
    font-size: 14px;
    color: var(--text-muted);
  }
}

::v-deep .el-form-item {
  margin-bottom: var(--spacing-lg);
}

::v-deep .el-input__inner {
  background: var(--bg-secondary);
  border-color: var(--border-color);
  color: var(--text-primary);
  height: 48px;
  
  &::placeholder {
    color: var(--text-muted);
  }
  
  &:focus {
    border-color: var(--primary-color);
  }
}

::v-deep .el-input__prefix {
  color: var(--text-muted);
}

.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
  border: none;
  
  &:hover {
    background: linear-gradient(135deg, var(--primary-light), var(--primary-color));
  }
}

.login-footer {
  text-align: center;
  margin-top: var(--spacing-lg);
  
  a {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-xs);
    font-size: 14px;
    color: var(--text-muted);
    
    &:hover {
      color: var(--primary-color);
    }
  }
}

.bg-effects {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.15;
  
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
</style>

