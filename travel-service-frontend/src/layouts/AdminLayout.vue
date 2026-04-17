<template>
  <el-container class="layout">
    <el-aside :width="asideWidth" class="aside" :class="{ 'aside--collapsed': collapsed }">
      <div class="brand" @click="router.push('/home')">
        <div class="brand-mark" aria-hidden="true">文</div>
        <div v-show="!collapsed" class="brand-text">
          <span class="brand-title">文旅后台</span>
          <span class="brand-sub">运营管理中心</span>
        </div>
      </div>

      <el-scrollbar class="aside-scroll">
        <el-menu
          class="aside-menu"
          :default-active="activeMenu"
          :default-openeds="defaultOpenSubmenus"
          router
          :collapse="collapsed"
          background-color="transparent"
        >
          <el-menu-item index="/home">
            <el-icon><Odometer /></el-icon>
            <span>工作台</span>
          </el-menu-item>

          <el-sub-menu index="sub-wuhan">
            <template #title>
              <el-icon><MapLocation /></el-icon>
              <span>玩转武汉</span>
            </template>
            <el-menu-item index="/wuhan/scenic">
              <el-icon><Location /></el-icon>
              <span>特色景点</span>
            </el-menu-item>
            <el-menu-item v-for="c in poiCategories" :key="c.code" :index="`/wuhan/poi/${c.code}`">
              <el-icon><Grid /></el-icon>
              <span>{{ c.label }}</span>
            </el-menu-item>
            <el-menu-item index="/wuhan/poi-categories">
              <el-icon><Setting /></el-icon>
              <span>品类设置</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="sub-activity">
            <template #title>
              <el-icon><Calendar /></el-icon>
              <span>活动日历</span>
            </template>
            <el-menu-item index="/activity">
              <el-icon><Tickets /></el-icon>
              <span>活动管理</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="sub-hot">
            <template #title>
              <el-icon><Star /></el-icon>
              <span>热门推荐</span>
            </template>
            <el-menu-item index="/home-hot">
              <el-icon><TrendCharts /></el-icon>
              <span>首页热门 POI</span>
            </el-menu-item>
            <el-menu-item index="/banner">
              <el-icon><Picture /></el-icon>
              <span>首页轮播</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="sub-strategy">
            <template #title>
              <el-icon><Reading /></el-icon>
              <span>精选攻略</span>
            </template>
            <el-menu-item index="/strategy">
              <el-icon><Notebook /></el-icon>
              <span>攻略管理</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="sub-ops">
            <template #title>
              <el-icon><Operation /></el-icon>
              <span>运营</span>
            </template>
            <el-menu-item index="/map-config">
              <el-icon><Place /></el-icon>
              <span>地图配置</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="sub-user">
            <template #title>
              <el-icon><User /></el-icon>
              <span>用户与风控</span>
            </template>
            <el-menu-item index="/user">
              <el-icon><UserFilled /></el-icon>
              <span>用户管理</span>
            </el-menu-item>
            <el-menu-item index="/feedback">
              <el-icon><Warning /></el-icon>
              <span>投诉反馈</span>
            </el-menu-item>
            <el-menu-item index="/audit">
              <el-icon><Document /></el-icon>
              <span>操作审计</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-scrollbar>

      <button type="button" class="collapse-btn" :aria-expanded="!collapsed" @click="collapsed = !collapsed">
        <el-icon :size="18">
          <Fold v-if="!collapsed" />
          <Expand v-else />
        </el-icon>
        <span v-if="!collapsed" class="collapse-label">收起侧栏</span>
      </button>
    </el-aside>

    <el-container class="right-col">
      <el-header class="header" height="56px">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="breadcrumbTail">{{ breadcrumbTail }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <div class="user-chip">
            <el-avatar :size="36" class="user-avatar">{{ avatarLetter }}</el-avatar>
            <div class="user-lines">
              <span class="user-name">{{ displayName }}</span>
              <span class="user-tag">管理员</span>
            </div>
          </div>
          <el-button type="danger" plain round size="small" class="logout-btn" @click="logout">
            <el-icon class="logout-ic"><SwitchButton /></el-icon>
            退出
          </el-button>
        </div>
      </el-header>
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Odometer,
  Location,
  Picture,
  User,
  Warning,
  Document,
  Fold,
  Expand,
  SwitchButton,
  MapLocation,
  Grid,
  Setting,
  Calendar,
  Tickets,
  Star,
  TrendCharts,
  Reading,
  Notebook,
  Operation,
  Place,
  UserFilled,
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const collapsed = ref(false)

const poiCategories = [
  { code: 'HOTEL', label: '酒店' },
  { code: 'FOOD', label: '美食' },
  { code: 'LIBRARY', label: '图书馆' },
  { code: 'MUSEUM', label: '博物馆' },
  { code: 'PARK', label: '公园' },
  { code: 'SHOP', label: '购物' },
  { code: 'SHOW', label: '演出场馆' },
] as const

/** 与 `el-menu-item` 的 `index` 一致，用于高亮（含编辑子路径） */
const routableIndices = computed(() => {
  const paths = new Set<string>(['/home'])
  paths.add('/wuhan/scenic')
  for (const c of poiCategories) {
    paths.add(`/wuhan/poi/${c.code}`)
  }
  paths.add('/wuhan/poi-categories')
  paths.add('/activity')
  paths.add('/strategy')
  paths.add('/home-hot')
  paths.add('/banner')
  paths.add('/map-config')
  paths.add('/user')
  paths.add('/feedback')
  paths.add('/audit')
  return [...paths]
})

const asideWidth = computed(() => (collapsed.value ? '64px' : '232px'))

const activeMenu = computed(() => {
  const p = route.path
  if (p === '/' || p === '/home') return '/home'
  const sorted = [...routableIndices.value].sort((a, b) => b.length - a.length)
  const hit = sorted.find((idx) => p === idx || p.startsWith(`${idx}/`))
  return hit ?? p
})

const defaultOpenSubmenus = computed(() => {
  const p = route.path
  const open: string[] = []
  if (p.startsWith('/wuhan')) open.push('sub-wuhan')
  if (p.startsWith('/activity')) open.push('sub-activity')
  if (p.startsWith('/home-hot') || p.startsWith('/banner')) open.push('sub-hot')
  if (p.startsWith('/strategy')) open.push('sub-strategy')
  if (p.startsWith('/map-config')) open.push('sub-ops')
  if (p.startsWith('/user') || p.startsWith('/feedback') || p.startsWith('/audit')) open.push('sub-user')
  return open
})

const breadcrumbTail = computed(() => {
  const m = [...route.matched].reverse().find((r) => r.meta?.title)
  if (!m?.meta?.title) return ''
  if (route.path === '/home' || route.path === '/') return ''
  return String(m.meta.title)
})

const displayName = computed(() => auth.profile?.displayName?.trim() || auth.profile?.username || '管理员')

const avatarLetter = computed(() => {
  const n = displayName.value
  if (!n) return '管'
  const ch = n.match(/[\u4e00-\u9fa5]/)
  if (ch) return ch[0]
  return n.slice(0, 1).toUpperCase()
})

function logout() {
  auth.logout()
  router.replace('/login')
}
</script>

<style scoped>
.layout {
  height: 100%;
  background: var(--admin-bg, #eef2f6);
}

.aside {
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #0f172a 0%, #1e293b 52%, #0f172a 100%);
  color: #e2e8f0;
  box-shadow: 4px 0 24px rgba(15, 23, 42, 0.12);
  z-index: 2;
  transition: width 0.22s ease;
}

.aside--collapsed .brand-mark {
  width: 36px;
  height: 36px;
  font-size: 16px;
}

.aside--collapsed .brand {
  justify-content: center;
  padding: 14px 8px 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 16px 16px;
  cursor: pointer;
  user-select: none;
  border-bottom: 1px solid rgba(148, 163, 184, 0.15);
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
  color: #fff;
  background: linear-gradient(135deg, #38bdf8, #2563eb);
  box-shadow: 0 4px 14px rgba(37, 99, 235, 0.45);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
  color: #f8fafc;
  letter-spacing: 0.06em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-sub {
  font-size: 11px;
  color: #94a3b8;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
}

.aside-scroll {
  flex: 1;
  min-height: 0;
}

.aside-menu {
  border-right: none !important;
  padding: 8px 8px 12px;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: rgba(226, 232, 240, 0.82);
  --el-menu-hover-text-color: #f8fafc;
  --el-menu-active-color: #f8fafc;
  --el-menu-hover-bg-color: rgba(148, 163, 184, 0.12);
}

.aside-menu:not(.el-menu--collapse) {
  width: 100% !important;
}

.aside-menu :deep(.el-menu-item) {
  border-radius: 10px;
  margin-bottom: 4px;
  height: 44px;
  font-size: 14px;
}

.aside-menu :deep(.el-menu-item .el-icon) {
  font-size: 18px;
}

.aside-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.22), rgba(37, 99, 235, 0.08)) !important;
  box-shadow: inset 3px 0 0 #38bdf8;
  font-weight: 600;
}

.aside-menu :deep(.el-menu-item:hover) {
  background-color: rgba(148, 163, 184, 0.12) !important;
}

.aside-menu :deep(.el-sub-menu__title) {
  border-radius: 10px;
  margin-bottom: 4px;
  height: 44px;
  font-size: 14px;
  color: rgba(226, 232, 240, 0.88);
}

.aside-menu :deep(.el-sub-menu__title:hover) {
  background-color: rgba(148, 163, 184, 0.1) !important;
}

.aside-menu :deep(.el-sub-menu .el-menu) {
  background: transparent !important;
}

.aside-menu :deep(.el-sub-menu .el-menu-item) {
  padding-left: 50px !important;
  height: 40px;
  font-size: 13px;
}

.aside-menu :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #f8fafc;
}

.aside--collapsed .collapse-btn {
  margin: 8px 8px 12px;
  padding: 10px 6px;
}

.collapse-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 8px 12px 12px;
  padding: 10px 8px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.5);
  color: #94a3b8;
  cursor: pointer;
  font-size: 13px;
  transition:
    color 0.2s,
    border-color 0.2s,
    background 0.2s;
}

.collapse-btn:hover {
  color: #e2e8f0;
  border-color: rgba(56, 189, 248, 0.35);
  background: rgba(30, 41, 59, 0.85);
}

.collapse-label {
  white-space: nowrap;
}

.right-col {
  min-width: 0;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset;
}

.header-left :deep(.el-breadcrumb__inner) {
  font-weight: 500;
}

.header-left :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: #303133;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  background: linear-gradient(135deg, #6366f1, #2563eb);
  color: #fff;
  font-weight: 600;
  font-size: 15px;
}

.user-lines {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-tag {
  font-size: 11px;
  color: #909399;
}

.logout-btn {
  font-weight: 500;
}

.logout-ic {
  margin-right: 4px;
  vertical-align: text-bottom;
}

.main {
  --el-main-padding: 0;
  min-height: calc(100vh - 56px);
  background: linear-gradient(180deg, #eef2f6 0%, #e8edf3 40%, #f0f4f8 100%);
  padding: 20px 22px 28px;
  box-sizing: border-box;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
