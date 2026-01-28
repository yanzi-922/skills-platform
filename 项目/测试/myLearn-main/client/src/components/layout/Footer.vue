<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-brand">
        <span class="logo-icon">✦</span>
        <span class="logo-text">Skills</span>
        <p class="tagline">展示你的技能，分享你的创作</p>
      </div>
      
      <div class="footer-links">
        <div class="link-group">
          <h4>浏览</h4>
          <router-link to="/">首页</router-link>
          <router-link to="/search">搜索</router-link>
        </div>
        <div class="link-group">
          <h4>联系</h4>
          <a href="https://github.com" target="_blank">GitHub</a>
          <a href="mailto:contact@example.com">邮箱</a>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} Skills Platform. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'Footer',
  computed: {
    currentYear() {
      return new Date().getFullYear()
    }
  }
}
</script>

<style lang="scss" scoped>
.footer {
  margin-top: auto;
  background: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  padding: var(--spacing-2xl) 0 var(--spacing-lg);
}

.footer-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 var(--spacing-lg);
}

.footer-brand {
  margin-bottom: var(--spacing-xl);
  
  .logo-icon {
    font-size: 28px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .logo-text {
    font-size: 24px;
    font-weight: 700;
    margin-left: var(--spacing-sm);
    background: linear-gradient(135deg, var(--text-primary), var(--primary-light));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  
  .tagline {
    margin-top: var(--spacing-sm);
    color: var(--text-muted);
    font-size: 14px;
  }
}

.footer-links {
  display: flex;
  gap: var(--spacing-2xl);
  margin-bottom: var(--spacing-xl);
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: var(--spacing-lg);
  }
}

.link-group {
  h4 {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: var(--spacing-md);
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  
  a {
    display: block;
    color: var(--text-secondary);
    font-size: 14px;
    margin-bottom: var(--spacing-sm);
    transition: color var(--transition-fast);
    
    &:hover {
      color: var(--primary-color);
    }
  }
}

.footer-bottom {
  padding-top: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
  
  p {
    font-size: 13px;
    color: var(--text-muted);
    text-align: center;
  }
}
</style>

