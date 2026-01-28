<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>登录</h1>
      <p class="sub">登录后可评论、点赞、收藏、关注</p>

      <el-form ref="formRef" :model="form" :rules="rules" @submit.native.prevent="onSubmit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="el-icon-user" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="el-icon-lock" show-password />
        </el-form-item>
        <el-button type="primary" class="submit" :loading="loading" native-type="submit">
          {{ loading ? '登录中...' : '登录' }}
        </el-button>
      </el-form>

      <div class="footer">
        <span>没有账号？</span>
        <router-link to="/register">去注册</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      form: {
        username: '',
        password: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      }
    }
  },
  methods: {
    ...mapActions('user', ['login']),
    onSubmit() {
      this.$refs.formRef.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        try {
          await this.login(this.form)
          this.$message.success('登录成功')
          const redirect = this.$route.query.redirect || '/'
          this.$router.replace(redirect)
        } catch (e) {
          this.$message.error(e.response?.data?.message || '登录失败')
        } finally {
          this.loading = false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.auth-page {
  min-height: calc(100vh - 72px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl) var(--spacing-lg);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  padding: var(--spacing-2xl);
}

h1 {
  font-size: 22px;
  margin-bottom: 6px;
}

.sub {
  color: var(--text-muted);
  font-size: 13px;
  margin-bottom: var(--spacing-lg);
}

::v-deep .el-input__inner {
  background: var(--bg-secondary);
  border-color: var(--border-color);
  color: var(--text-primary);
}

.submit {
  width: 100%;
  height: 44px;
}

.footer {
  margin-top: var(--spacing-lg);
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
  a { margin-left: 6px; }
}
</style>


