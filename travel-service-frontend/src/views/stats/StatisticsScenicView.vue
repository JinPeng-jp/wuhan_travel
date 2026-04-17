<template>
  <div class="stats-page">
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-copy">
          <p class="hero-kicker">统计信息</p>
          <h1 class="hero-title">特色景点 · 数据概览</h1>
          <p class="hero-desc">
            详情访问量来自小程序「详情页浏览」上报（<code>user_page_view</code>，POI 维度）；收藏、打卡、评论与景点维度一致。无关联 POI
            的景点访问量为 0。
          </p>
        </div>
        <div class="hero-blob" aria-hidden="true" />
      </div>
    </section>

    <div v-loading="loading" class="metrics-row">
      <div class="metric-card metric-card--views">
        <div class="metric-ic"><el-icon :size="28"><View /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">详情访问总计</span>
          <span class="metric-value">{{ fmt(totals.views) }}</span>
        </div>
      </div>
      <div class="metric-card metric-card--fav">
        <div class="metric-ic"><el-icon :size="28"><StarFilled /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">收藏总计</span>
          <span class="metric-value">{{ fmt(totals.favs) }}</span>
        </div>
      </div>
      <div class="metric-card metric-card--chk">
        <div class="metric-ic"><el-icon :size="28"><Stamp /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">打卡总计</span>
          <span class="metric-value">{{ fmt(totals.checks) }}</span>
        </div>
      </div>
      <div class="metric-card metric-card--cmt">
        <div class="metric-ic"><el-icon :size="28"><ChatDotRound /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">评论总计</span>
          <span class="metric-value">{{ fmt(totals.comments) }}</span>
        </div>
      </div>
    </div>

    <el-card class="table-card" shadow="hover">
      <template #header>
        <div class="card-head">
          <span class="card-title">按景点排行</span>
          <el-button type="primary" plain :icon="RefreshRight" @click="load">刷新</el-button>
        </div>
      </template>

      <el-table :data="rows" class="heat-table" border stripe empty-text="暂无数据">
        <el-table-column label="排名" width="72" align="center">
          <template #default="{ $index }">
            <span class="rank" :class="rankClass($index)">{{ $index + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column label="封面" width="100" align="center">
          <template #default="{ row }">
            <el-image v-if="thumb(row)" :src="thumb(row)!" class="thumb" fit="cover" preview-teleported />
            <span v-else class="no-cover">—</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="景点" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small" round>
              {{ row.status === 1 ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="详情访问" min-width="160" align="left">
          <template #default="{ row }">
            <div class="bar-cell">
              <span class="bar-num">{{ fmt(row.detailViews) }}</span>
              <div class="bar-track">
                <div class="bar-fill bar-fill--views" :style="{ width: barPct(row.detailViews, maxViews) }" />
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="favoriteCount" label="收藏" width="88" align="center">
          <template #default="{ row }">{{ fmt(row.favoriteCount) }}</template>
        </el-table-column>
        <el-table-column prop="checkinCount" label="打卡" width="88" align="center">
          <template #default="{ row }">{{ fmt(row.checkinCount) }}</template>
        </el-table-column>
        <el-table-column prop="commentCount" label="评论" width="88" align="center">
          <template #default="{ row }">{{ fmt(row.commentCount) }}</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { View, StarFilled, Stamp, ChatDotRound, RefreshRight } from '@element-plus/icons-vue'
import * as api from '@/api/adminStats'
import type { ScenicStatRow } from '@/types/admin'

const loading = ref(false)
const rows = ref<ScenicStatRow[]>([])

const totals = computed(() => {
  let views = 0
  let favs = 0
  let checks = 0
  let comments = 0
  for (const r of rows.value) {
    views += Number(r.detailViews) || 0
    favs += Number(r.favoriteCount) || 0
    checks += Number(r.checkinCount) || 0
    comments += Number(r.commentCount) || 0
  }
  return { views, favs, checks, comments }
})

const maxViews = computed(() => {
  let m = 0
  for (const r of rows.value) {
    const v = Number(r.detailViews) || 0
    if (v > m) m = v
  }
  return m || 1
})

function fmt(n: number) {
  return (n ?? 0).toLocaleString('zh-CN')
}

function thumb(row: ScenicStatRow) {
  const s = row.coverImages?.trim()
  if (!s) return ''
  return s.split(',')[0].trim() || ''
}

function barPct(value: number, max: number) {
  const v = Number(value) || 0
  const p = max > 0 ? Math.round((v / max) * 100) : 0
  return `${Math.min(100, p)}%`
}

function rankClass(i: number) {
  if (i === 0) return 'rank--gold'
  if (i === 1) return 'rank--silver'
  if (i === 2) return 'rank--bronze'
  return ''
}

async function load() {
  loading.value = true
  try {
    const list = await api.statsScenicHeat()
    rows.value = (list || []).map((r) => ({
      scenicId: Number(r.scenicId),
      name: r.name,
      shortAddress: r.shortAddress,
      coverImages: r.coverImages,
      status: r.status != null ? Number(r.status) : null,
      poiId: r.poiId != null ? Number(r.poiId) : null,
      detailViews: Number(r.detailViews) || 0,
      favoriteCount: Number(r.favoriteCount) || 0,
      checkinCount: Number(r.checkinCount) || 0,
      commentCount: Number(r.commentCount) || 0,
    }))
  } finally {
    loading.value = false
  }
}

onMounted(() => load())
</script>

<style scoped>
.stats-page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 4px 4px 40px;
}

.hero {
  margin-bottom: 22px;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(135deg, #0c4a6e 0%, #155e75 42%, #164e63 100%);
  box-shadow: 0 20px 50px rgba(8, 47, 73, 0.35);
}

.hero-inner {
  position: relative;
  padding: 28px 32px 30px;
  color: #f0f9ff;
}

.hero-blob {
  position: absolute;
  right: -40px;
  top: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(56, 189, 248, 0.45), transparent 65%);
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 1;
  max-width: 720px;
}

.hero-kicker {
  margin: 0 0 10px;
  font-size: 13px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  opacity: 0.85;
}

.hero-title {
  margin: 0 0 12px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.hero-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.9;
}

.hero-desc code {
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.35);
}

.metrics-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

@media (max-width: 960px) {
  .metrics-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 16px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}

.metric-ic {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.metric-card--views .metric-ic {
  background: linear-gradient(145deg, #0ea5e9, #0369a1);
}
.metric-card--fav .metric-ic {
  background: linear-gradient(145deg, #f59e0b, #d97706);
}
.metric-card--chk .metric-ic {
  background: linear-gradient(145deg, #10b981, #047857);
}
.metric-card--cmt .metric-ic {
  background: linear-gradient(145deg, #8b5cf6, #6d28d9);
}

.metric-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.metric-label {
  font-size: 12px;
  color: #64748b;
}

.metric-value {
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
  letter-spacing: 0.02em;
}

.table-card {
  border-radius: 16px;
  border: none;
  overflow: hidden;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.heat-table :deep(.el-table__header th) {
  background: #f1f5f9 !important;
  color: #475569;
  font-weight: 600;
}

.thumb {
  width: 64px;
  height: 40px;
  border-radius: 8px;
}

.no-cover {
  color: #cbd5e1;
  font-size: 13px;
}

.rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 13px;
  color: #64748b;
  background: #f1f5f9;
}

.rank--gold {
  color: #92400e;
  background: linear-gradient(135deg, #fde68a, #fcd34d);
}
.rank--silver {
  color: #475569;
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
}
.rank--bronze {
  color: #9a3412;
  background: linear-gradient(135deg, #fed7aa, #fdba74);
}

.bar-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 0;
}

.bar-num {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
  font-size: 13px;
}

.bar-track {
  height: 8px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}

.bar-fill--views {
  background: linear-gradient(90deg, #38bdf8, #2563eb);
}
</style>
