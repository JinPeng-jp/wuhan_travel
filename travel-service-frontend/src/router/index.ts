import { createRouter, createWebHistory } from 'vue-router'
import type { RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getToken } from '@/api/http'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/home' },
        {
          path: 'home',
          name: 'dashboard',
          meta: { title: '工作台' },
          component: () => import('@/views/dashboard/DashboardView.vue'),
        },
        {
          path: 'scenic',
          name: 'scenic-list',
          meta: { title: '景点管理' },
          component: () => import('@/views/scenic/ScenicListView.vue'),
        },
        {
          path: 'scenic/edit/:id',
          name: 'scenic-edit',
          meta: { title: '编辑景点' },
          component: () => import('@/views/scenic/ScenicEditView.vue'),
        },
        {
          path: 'banner',
          name: 'banner-list',
          meta: { title: '首页轮播' },
          component: () => import('@/views/banner/BannerListView.vue'),
        },
        {
          path: 'comment',
          name: 'comment-list',
          meta: { title: '评论管理' },
          component: () => import('@/views/comment/CommentListView.vue'),
        },
        {
          path: 'user',
          name: 'user-list',
          meta: { title: '用户管理' },
          component: () => import('@/views/user/UserListView.vue'),
        },
        {
          path: 'user/:id',
          name: 'user-detail',
          meta: { title: '用户详情' },
          component: () => import('@/views/user/UserDetailView.vue'),
        },
        {
          path: 'feedback',
          name: 'feedback-list',
          meta: { title: '投诉反馈' },
          component: () => import('@/views/feedback/FeedbackListView.vue'),
        },
        {
          path: 'audit',
          name: 'audit-list',
          meta: { title: '操作审计' },
          component: () => import('@/views/audit/AuditListView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach(async (to: RouteLocationNormalized) => {
  const publicRoute = to.meta.public === true
  const hasToken = !!getToken()

  if (!publicRoute && !hasToken) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && hasToken) {
    return { path: '/home' }
  }
  if (to.meta.requiresAuth && hasToken) {
    const auth = useAuthStore()
    if (!auth.profile) {
      await auth.restoreProfile()
    }
  }
  return true
})

export default router
