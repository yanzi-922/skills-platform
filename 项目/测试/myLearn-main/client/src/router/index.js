import Vue from 'vue'
import VueRouter from 'vue-router'
import { getAuthRole, getAuthToken } from '@/utils/jwt'

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页 - Skills 作品展示' }
  },
  {
    path: '/work/:id',
    name: 'WorkDetail',
    component: () => import('@/views/WorkDetail.vue'),
    meta: { title: '作品详情' }
  },
  {
    path: '/category/:id',
    name: 'Category',
    component: () => import('@/views/Category.vue'),
    meta: { title: '分类浏览' }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/Search.vue'),
    meta: { title: '搜索结果' }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', guest: true }
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('@/views/Favorites.vue'),
    meta: { title: '我的收藏', requiresUser: true }
  },
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/views/admin/WorkEdit.vue'),
    meta: { title: '发布作品', requiresAuth: true }
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/Login.vue'),
    meta: { title: '管理员登录', guest: true }
  },
  {
    path: '/admin',
    name: 'Admin',
    redirect: '/admin/works',
    component: () => import('@/views/admin/Layout.vue'),
    meta: { requiresAdmin: true },
    children: [
      {
        path: 'works',
        name: 'AdminWorks',
        component: () => import('@/views/admin/Works.vue'),
        meta: { title: '作品管理' }
      },
      {
        path: 'works/create',
        name: 'AdminWorkCreate',
        component: () => import('@/views/admin/WorkEdit.vue'),
        meta: { title: '创建作品' }
      },
      {
        path: 'works/:id/edit',
        name: 'AdminWorkEdit',
        component: () => import('@/views/admin/WorkEdit.vue'),
        meta: { title: '编辑作品' }
      },
      {
        path: 'categories',
        name: 'AdminCategories',
        component: () => import('@/views/admin/Categories.vue'),
        meta: { title: '分类管理' }
      }
    ]
  },
  {
    path: '*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面未找到' }
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { x: 0, y: 0 }
    }
  }
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title || 'Skills 作品展示平台'
  
  const token = getAuthToken()
  const role = getAuthRole()

  // 需要任意登录态（user/admin）
  if (to.meta.requiresAuth && !token) {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }

  // 管理后台：必须是 admin（但 /admin/login 允许匿名访问）
  if (to.meta.requiresAdmin && role !== 'admin') {
    return next({ name: 'AdminLogin' })
  }

  // 普通用户页面：必须是 user
  if (to.meta.requiresUser && role !== 'user') {
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  }

  // 已登录“普通用户”访问登录/注册页，直接回首页（管理员不拦截，避免你无法登录普通用户）
  if ((to.name === 'Login' || to.name === 'Register') && role === 'user') {
    return next({ name: 'Home' })
  }

  next()
})

export default router

