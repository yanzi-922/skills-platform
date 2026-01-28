<template>
  <div class="not-found">
    <div class="content">
      <h1 class="code">404</h1>
      <h2 class="title">页面未找到</h2>
      <p class="message">抱歉，您访问的页面不存在或已被移除</p>
      <router-link to="/" class="btn btn-primary">
        <i class="el-icon-s-home"></i>
        返回首页
      </router-link>
    </div>
    <div class="bg-effects">
      <div class="glow glow-1"></div>
      <div class="glow glow-2"></div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound'
}
</script>

<style lang="scss" scoped>
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.content {
  text-align: center;
  position: relative;
  z-index: 1;
}

.code {
  font-size: 120px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
  margin-bottom: var(--spacing-md);
  
  @media (min-width: 768px) {
    font-size: 180px;
  }
}

.title {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: var(--spacing-md);
  
  @media (min-width: 768px) {
    font-size: 36px;
  }
}

.message {
  font-size: 16px;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xl);
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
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
  opacity: 0.2;
  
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

