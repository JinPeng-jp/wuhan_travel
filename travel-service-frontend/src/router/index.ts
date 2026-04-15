import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getToken } from '@/api/http'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/views/LayoutView.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/scenic' },
        {
          path: 'scenic',
          name: 'scenic-list',
          component: () => import('@/views/scenic/ScenicListView.vue'),
        },
        {
          path: 'scenic/edit/:id',
          name: 'scenic-edit',
          component: () => import('@/views/scenic/ScenicEditView.vue'),
        },
        {
          path: 'banner',
          name: 'banner-list',
          component: () => import('@/views/banner/BannerListView.vue'),
        },
        {
          path: 'comment',
          name: 'comment-list',
          component: () => import('@/views/comment/CommentListView.vue'),
        },
        {
          path: 'user',
          name: 'user-list',
          component: () => import('@/views/user/UserListView.vue'),
        },
        {
          path: 'user/:id',
          name: 'user-detail',
          component: () => import('@/views/user/UserDetailView.vue'),
        },
        {
          path: 'feedback',
          name: 'feedback-list',
          component: () => import('@/views/feedback/FeedbackListView.vue'),
        },
        {
          path: 'audit',
          name: 'audit-list',
          component: () => import('@/views/audit/AuditListView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const publicRoute = to.meta.public === true
  const hasToken = !!getToken()

  if (!publicRoute && !hasToken) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && hasToken) {
    return { path: '/scenic' }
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
