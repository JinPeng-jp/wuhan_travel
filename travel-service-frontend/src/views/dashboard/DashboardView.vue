<template>
  <div class="dash-page">
    <section class="hero">
      <div class="hero-text">
        <p class="hero-kicker">{{ greeting }}，{{ userLabel }}</p>
        <h1 class="hero-title">工作台</h1>
        <p class="hero-desc">从下方入口进入各业务模块；数据与小程序端实时联动，修改后请及时核对前台展示。</p>
      </div>
      <div class="hero-aside">
        <div class="clock-card">
          <span class="clock-date">{{ dateLine }}</span>
          <span class="clock-time">{{ timeLine }}</span>
        </div>
      </div>
    </section>

    <h2 class="section-title">快捷入口</h2>
    <div class="tiles">
      <button v-for="item in entries" :key="item.key" type="button" class="tile" @click="$router.push(item.to)">
        <div class="tile-icon" :class="item.tone">
          <el-icon :size="26"><component :is="item.icon" /></el-icon>
        </div>
        <div class="tile-body">
          <span class="tile-name">{{ item.name }}</span>
          <span class="tile-desc">{{ item.desc }}</span>
        </div>
        <el-icon class="tile-arrow" :size="18"><ArrowRight /></el-icon>
      </button>
    </div>

    <el-row :gutter="16" class="tips-row">
      <el-col :xs="24" :md="12">
        <el-card class="tip-card" shadow="never">
          <template #header>
            <span class="tip-head">操作建议</span>
          </template>
          <ul class="tip-list">
            <li>景点与玩转武汉地点封面使用 OSS 地址；评论请在各资源详情页的「用户评论」Tab 中处理。</li>
            <li>投诉反馈处理请填写<strong>公开答复</strong>，用户将在小程序端看到进度与内容。</li>
          </ul>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card class="tip-card tip-card--muted" shadow="never">
          <template #header>
            <span class="tip-head">安全提示</span>
          </template>
          <p class="tip-para">离开工位请使用右上角退出登录；生产环境务必修改默认管理员密码与 JWT 密钥。</p>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  ArrowRight,
  Location,
  Picture,
  User,
  Warning,
  Document,
  Calendar,
  Reading,
  Star,
  DataLine,
  Grid,
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 30_000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const userLabel = computed(() => auth.profile?.displayName?.trim() || auth.profile?.username || '管理员')

const greeting = computed(() => {
  const h = now.value.getHours()
  if (h < 12) return '上午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const dateLine = computed(() => {
  const d = now.value
  const w = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 周${w}`
})

const timeLine = computed(() => {
  const d = now.value
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
})

const entries: {
  key: string
  to: RouteLocationRaw
  name: string
  desc: string
  icon: Component
  tone: string
}[] = [
  {
    key: 'wuhan-scenic-tag',
    to: { path: '/wuhan/locations', query: { tag: 'SCENIC' } },
    name: '特色景点',
    desc: '与小程序一致：按「特色景点」标签筛选地点，在同一模块维护',
    icon: Location,
    tone: 'tone-blue',
  },
  {
    key: 'wuhan-locations',
    to: '/wuhan/locations',
    name: '玩转武汉地点',
    desc: '统一维护各类点位，用标签区分；小程序仍按原分类入口展示',
    icon: Grid,
    tone: 'tone-teal',
  },
  {
    key: 'activity',
    to: '/activity',
    name: '活动日历',
    desc: '活动时间、封面、场地与上下架',
    icon: Calendar,
    tone: 'tone-violet',
  },
  {
    key: 'strategy',
    to: '/strategy',
    name: '精选攻略',
    desc: '攻略正文、封面、状态与评论',
    icon: Reading,
    tone: 'tone-indigo',
  },
  {
    key: 'home-hot',
    to: '/home-hot',
    name: '首页热门',
    desc: '首页推荐槽位与排序',
    icon: Star,
    tone: 'tone-amber',
  },
  {
    key: 'stats-scenic',
    to: '/wuhan/stats/scenic',
    name: '统计信息',
    desc: '全站浏览、收藏与点赞、地点打卡、评论汇总与明细',
    icon: DataLine,
    tone: 'tone-cyan',
  },
  {
    key: 'banner',
    to: '/banner',
    name: '首页轮播',
    desc: '配置首页 Banner 与跳转',
    icon: Picture,
    tone: 'tone-rose',
  },
  {
    key: 'user',
    to: '/user',
    name: '用户管理',
    desc: '查询用户、封禁与解封',
    icon: User,
    tone: 'tone-amber',
  },
  {
    key: 'feedback',
    to: '/feedback',
    name: '投诉反馈',
    desc: '处理用户投诉与满意度闭环',
    icon: Warning,
    tone: 'tone-rose',
  },
  {
    key: 'audit',
    to: '/audit',
    name: '操作审计',
    desc: '查看管理员关键操作记录',
    icon: Document,
    tone: 'tone-slate',
  },
]
</script>

<style scoped>
.dash-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 4px 4px 32px;
}

.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 28px;
  padding: 28px 28px 26px;
  border-radius: 16px;
  background: linear-gradient(135deg, #1e3a5f 0%, #0f766e 48%, #134e4a 100%);
  color: #fff;
  box-shadow: 0 12px 40px rgba(15, 118, 110, 0.25);
}

.hero-text {
  flex: 1;
  min-width: 220px;
}

.hero-kicker {
  margin: 0 0 8px;
  font-size: 14px;
  opacity: 0.92;
  letter-spacing: 0.02em;
}

.hero-title {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.hero-desc {
  margin: 0;
  max-width: 520px;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.88;
}

.hero-aside {
  display: flex;
  align-items: center;
}

.clock-card {
  min-width: 168px;
  padding: 16px 20px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.clock-date {
  font-size: 13px;
  opacity: 0.9;
}

.clock-time {
  font-size: 26px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
}

.section-title {
  margin: 0 0 14px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
  margin-bottom: 24px;
}

.tile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  text-align: left;
  border: 1px solid #ebeef5;
  border-radius: 12px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    transform 0.15s;
}

.tile:hover {
  border-color: #c6e2ff;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.12);
  transform: translateY(-1px);
}

.tile:active {
  transform: translateY(0);
}

.tile-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.tone-blue {
  background: linear-gradient(145deg, #3b82f6, #1d4ed8);
}
.tone-violet {
  background: linear-gradient(145deg, #8b5cf6, #6d28d9);
}
.tone-teal {
  background: linear-gradient(145deg, #14b8a6, #0f766e);
}
.tone-indigo {
  background: linear-gradient(145deg, #6366f1, #4338ca);
}
.tone-amber {
  background: linear-gradient(145deg, #f59e0b, #d97706);
}
.tone-rose {
  background: linear-gradient(145deg, #f43f5e, #be123c);
}
.tone-slate {
  background: linear-gradient(145deg, #64748b, #334155);
}
.tone-cyan {
  background: linear-gradient(145deg, #06b6d4, #0e7490);
}

.tile-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tile-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.tile-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.45;
}

.tile-arrow {
  color: #c0c4cc;
  flex-shrink: 0;
  transition: color 0.2s, transform 0.2s;
}

.tile:hover .tile-arrow {
  color: #409eff;
  transform: translateX(2px);
}

.tips-row {
  align-items: stretch;
}

.tip-card {
  border-radius: 12px;
  border: 1px solid #ebeef5;
  height: 100%;
}

.tip-card :deep(.el-card__header) {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f2f5;
}

.tip-card--muted {
  background: #fafbfc;
}

.tip-head {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.tip-list {
  margin: 0;
  padding-left: 18px;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
}

.tip-list li {
  margin-bottom: 6px;
}

.tip-para {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
}
</style>
