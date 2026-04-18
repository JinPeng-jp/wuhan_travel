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
        { path: 'scenic', redirect: { path: '/wuhan/locations', query: { tag: 'SCENIC' } } },
        { path: 'comment', redirect: '/home' },
        {
          path: 'wuhan/scenic',
          name: 'wuhan-scenic-list',
          redirect: { path: '/wuhan/locations', query: { tag: 'SCENIC' } },
        },
        {
          path: 'wuhan/scenic/edit/:id',
          name: 'wuhan-scenic-edit',
          redirect: (to) => ({
            path: `/wuhan/locations/edit/${String(to.params.id)}`,
            query: { tag: 'SCENIC' },
          }),
        },
        {
          path: 'wuhan/locations',
          name: 'wuhan-locations',
          meta: { title: '地点管理' },
          component: () => import('@/views/poi/PlayWuhanLocationsView.vue'),
        },
        {
          path: 'wuhan/locations/edit/:id',
          name: 'wuhan-location-edit',
          meta: { title: '地点编辑' },
          component: () => import('@/views/poi/PoiEditView.vue'),
        },
        {
          path: 'wuhan/poi/:categoryCode',
          name: 'wuhan-poi-list-legacy',
          redirect: (to) => ({ path: '/wuhan/locations', query: { tag: String(to.params.categoryCode || '') } }),
        },
        {
          path: 'wuhan/poi/:categoryCode/edit/:id',
          name: 'wuhan-poi-edit-legacy',
          redirect: (to) => ({
            path: `/wuhan/locations/edit/${String(to.params.id)}`,
            query: to.params.categoryCode ? { tag: String(to.params.categoryCode) } : {},
          }),
        },
        {
          path: 'wuhan/poi-categories',
          name: 'wuhan-poi-categories',
          meta: { title: '标签管理' },
          component: () => import('@/views/poi/PoiCategoryListView.vue'),
        },
        {
          path: 'activity',
          name: 'activity-list',
          meta: { title: '活动日历' },
          component: () => import('@/views/activity/ActivityListView.vue'),
        },
        {
          path: 'activity/edit/:id',
          name: 'activity-edit',
          meta: { title: '编辑活动' },
          component: () => import('@/views/activity/ActivityEditView.vue'),
        },
        {
          path: 'strategy',
          name: 'strategy-list',
          meta: { title: '精选攻略' },
          component: () => import('@/views/strategy/StrategyListView.vue'),
        },
        {
          path: 'strategy/edit/:id',
          name: 'strategy-edit',
          meta: { title: '编辑攻略' },
          component: () => import('@/views/strategy/StrategyEditView.vue'),
        },
        {
          path: 'home-hot',
          name: 'home-hot',
          meta: { title: '热门推荐' },
          component: () => import('@/views/home-hot/HomeHotListView.vue'),
        },
        { path: 'map-config', redirect: '/wuhan/stats/scenic' },
        {
          path: 'wuhan/stats/scenic',
          name: 'wuhan-stats-scenic',
          meta: { title: '小程序数据统计' },
          component: () => import('@/views/stats/StatisticsScenicView.vue'),
        },
        {
          path: 'wuhan/stats/scenic/detail/:metric',
          name: 'wuhan-stats-mini-detail',
          meta: { title: '统计明细' },
          component: () => import('@/views/stats/MiniStatDetailView.vue'),
        },
        {
          path: 'banner',
          name: 'banner-list',
          meta: { title: '首页轮播' },
          component: () => import('@/views/banner/BannerListView.vue'),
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
