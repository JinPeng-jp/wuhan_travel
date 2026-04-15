<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="logo">文旅后台</div>
      <el-menu :default-active="active" router>
        <el-menu-item index="/scenic">景点管理</el-menu-item>
        <el-menu-item index="/banner">Banner</el-menu-item>
        <el-menu-item index="/comment">评论管理</el-menu-item>
        <el-menu-item index="/user">用户管理</el-menu-item>
        <el-menu-item index="/feedback">投诉反馈</el-menu-item>
        <el-menu-item index="/audit">操作审计</el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span class="title">运营管理</span>
        <div class="right">
          <span class="user">{{ auth.profile?.displayName || auth.profile?.username }}</span>
          <el-button type="primary" link @click="logout">退出</el-button>
        </div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const active = computed(() => {
  const p = route.path
  if (p.startsWith('/scenic')) return '/scenic'
  if (p.startsWith('/user')) return '/user'
  return p
})

function logout() {
  auth.logout()
  router.replace('/login')
}
</script>

<style scoped>
.layout {
  height: 100%;
}
.aside {
  background: #1d1e1f;
  color: #fff;
}
.logo {
  height: 56px;
  line-height: 56px;
  text-align: center;
  font-weight: 600;
  border-bottom: 1px solid #333;
}
.aside :deep(.el-menu) {
  border-right: none;
  background: transparent;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #ebeef5;
  background: #fff;
}
.title {
  font-size: 16px;
  font-weight: 500;
}
.right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.user {
  color: #606266;
  font-size: 14px;
}
.main {
  background: #f5f7fa;
  min-height: calc(100vh - 60px);
}
</style>
