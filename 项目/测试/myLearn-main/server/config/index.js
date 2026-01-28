// 配置文件
module.exports = {
  // 服务器配置
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // MongoDB 配置
  // 生产环境务必通过环境变量注入（避免在仓库中硬编码敏感信息）
  // 例如：mongodb://localhost:27017/skills-platform 或 mongodb+srv://...
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/skills-platform',
  
  // JWT 配置
  jwt: {
    secret: process.env.JWT_SECRET || 'skills-platform-jwt-secret-key-2024',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  },
  
  // 管理员默认账户
  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123456'
  },
  
  // 上传配置
  upload: {
    dir: process.env.UPLOAD_DIR || 'uploads',
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024 // 100MB
  }
}

