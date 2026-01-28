# Skills 在线分享平台

一个基于 Vue 2 + Node.js 构建的个人技能作品展示平台，支持作品上传、分类浏览、搜索筛选、pign互动

## 功能特性

- 🎨 **作品展示** - 瀑布流布局展示作品，支持图片和视频
- 📂 **分类管理** - 按技能分类浏览作品
- 🔍 **搜索筛选** - 关键词搜索、标签筛选
- 💬 **匿名评论** - 访客可匿名发表评论
- ❤️ **点赞功能** - 基于 localStorage 防重复点赞
- 🔐 **管理后台** - 管理员登录、作品/分类 CRUD
- 📱 **响应式设计** - 完美支持移动端

## 技术栈

### 前端
- Vue 2.x + Vue Router + Vuex
- Element UI 组件库
- SCSS 样式预处理
- Axios HTTP 客户端

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- Multer 文件上传

### 部署
- Docker + Docker Compose
- Nginx 反向代理

## 快速开始

### 环境要求
- Node.js >= 16
- MongoDB >= 5.0
- npm 或 yarn

### 本地开发

1. **克隆项目**
```bash
cd skills-platform
```

2. **启动后端**
```bash
cd server
npm install
npm run dev
```

3. **启动前端**
```bash
cd client
npm install
npm run serve
```

4. **访问应用**
- 前端: http://localhost:8080
- 后端 API: http://localhost:3000
- 管理后台: http://localhost:8080/admin

### 默认管理员账户
- 用户名: `admin`
- 密码: `admin123456`

## Docker 部署

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 环境变量配置

### 后端 (server)

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| PORT | 服务端口 | 3000 |
| NODE_ENV | 运行环境 | development |
| MONGODB_URI | MongoDB 连接串 | mongodb://localhost:27017/skills-platform |
| JWT_SECRET | JWT 密钥 | skills-platform-jwt-secret-key-2024 |
| JWT_EXPIRES_IN | Token 过期时间 | 7d |
| ADMIN_USERNAME | 默认管理员用户名 | admin |
| ADMIN_PASSWORD | 默认管理员密码 | admin123456 |

## 项目结构

```
skills-platform/
├── client/                 # 前端项目
│   ├── public/             # 静态资源
│   ├── src/
│   │   ├── api/            # API 请求封装
│   │   ├── components/     # 通用组件
│   │   ├── router/         # 路由配置
│   │   ├── store/          # Vuex 状态管理
│   │   ├── styles/         # 全局样式
│   │   ├── views/          # 页面组件
│   │   ├── App.vue
│   │   └── main.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── server/                 # 后端项目
│   ├── config/             # 配置文件
│   ├── middleware/         # 中间件
│   ├── models/             # 数据模型
│   ├── routes/             # API 路由
│   ├── utils/              # 工具函数
│   ├── uploads/            # 上传文件存储
│   ├── app.js              # 入口文件
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml      # Docker 编排
└── README.md
```

## API 接口

### 作品相关
- `GET /api/works` - 获取作品列表
- `GET /api/works/:id` - 获取作品详情
- `POST /api/works` - 创建作品 (需认证)
- `PUT /api/works/:id` - 更新作品 (需认证)
- `DELETE /api/works/:id` - 删除作品 (需认证)
- `POST /api/works/:id/like` - 点赞作品

### 分类相关
- `GET /api/categories` - 获取分类列表
- `GET /api/categories/:id` - 获取分类详情
- `POST /api/categories` - 创建分类 (需认证)
- `PUT /api/categories/:id` - 更新分类 (需认证)
- `DELETE /api/categories/:id` - 删除分类 (需认证)

### 评论相关
- `GET /api/works/:workId/comments` - 获取评论列表
- `POST /api/works/:workId/comments` - 发表评论
- `DELETE /api/works/:workId/comments/:commentId` - 删除评论 (需认证)

### 文件上传
- `POST /api/upload` - 单文件上传 (需认证)
- `POST /api/upload/multiple` - 多文件上传 (需认证)

### 管理员
- `POST /api/admin/login` - 管理员登录
- `GET /api/admin/check` - 验证 Token

## 许可证

MIT License

