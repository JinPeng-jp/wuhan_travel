<template>
  <div class="stats-page">
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-top">
          <div class="hero-copy">
            <p class="hero-kicker">统计信息</p>
            <h1 class="hero-title">小程序 · 数据概览</h1>
            <p class="hero-desc">
              覆盖全站详情页浏览（玩转武汉各分类、活动、攻略、反馈等）、地点收藏与攻略点赞、玩转武汉地点打卡、地点与攻略评论。
              详情页通过 <code>POST /api/user/page-view</code> 上报；点击各指标卡片可查看<strong>明细流水</strong>。
            </p>
          </div>
          <el-button
            class="hero-refresh"
            type="primary"
            plain
            :icon="RefreshRight"
            :loading="loading"
            @click="load"
          >
            刷新数据
          </el-button>
        </div>
        <div class="hero-blob" aria-hidden="true" />
      </div>
    </section>

    <div v-loading="loading" class="stats-body">
    <div class="metrics-grid">
      <button
        type="button"
        class="metric-card metric-card--views"
        @click="goDetail('page-views')"
      >
        <div class="metric-ic"><el-icon :size="28"><View /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">全站详情页浏览</span>
          <div class="metric-dual">
            <div class="metric-block">
              <span class="metric-block-k">今日</span>
              <span class="metric-block-v">{{ fmt(nz(summary.allDetailViewsToday)) }}</span>
            </div>
            <div class="metric-divider" aria-hidden="true" />
            <div class="metric-block">
              <span class="metric-block-k">累计</span>
              <span class="metric-block-v">{{ fmt(nz(summary.allDetailViewsTotal)) }}</span>
            </div>
          </div>
          <span class="metric-sub">近7日 {{ fmt(nz(summary.allDetailViewsLast7)) }} · 点击查看明细</span>
        </div>
        <el-icon class="metric-chevron"><ArrowRight /></el-icon>
      </button>

      <button type="button" class="metric-card metric-card--fav" @click="goDetail('fav-likes')">
        <div class="metric-ic"><el-icon :size="28"><StarFilled /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">收藏 + 攻略点赞</span>
          <div class="metric-dual">
            <div class="metric-block">
              <span class="metric-block-k">今日</span>
              <span class="metric-block-v">{{ fmt(nz(summary.favLikeToday)) }}</span>
            </div>
            <div class="metric-divider" aria-hidden="true" />
            <div class="metric-block">
              <span class="metric-block-k">累计</span>
              <span class="metric-block-v">{{ fmt(nz(summary.favLikeTotal)) }}</span>
            </div>
          </div>
          <span class="metric-sub">近7日 {{ fmt(nz(summary.favLikeLast7)) }} · 地点收藏与攻略点赞合并统计</span>
        </div>
        <el-icon class="metric-chevron"><ArrowRight /></el-icon>
      </button>

      <button type="button" class="metric-card metric-card--chk" @click="goDetail('poi-checkins')">
        <div class="metric-ic"><el-icon :size="28"><Stamp /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">地点打卡（玩转武汉）</span>
          <div class="metric-dual">
            <div class="metric-block">
              <span class="metric-block-k">今日</span>
              <span class="metric-block-v">{{ fmt(nz(summary.poiCheckinToday)) }}</span>
            </div>
            <div class="metric-divider" aria-hidden="true" />
            <div class="metric-block">
              <span class="metric-block-k">累计</span>
              <span class="metric-block-v">{{ fmt(nz(summary.poiCheckinTotal)) }}</span>
            </div>
          </div>
          <span class="metric-sub">近7日 {{ fmt(nz(summary.poiCheckinLast7)) }} · 仅统计已关联 POI 的打卡</span>
        </div>
        <el-icon class="metric-chevron"><ArrowRight /></el-icon>
      </button>

      <button type="button" class="metric-card metric-card--cmt" @click="goDetail('app-comments')">
        <div class="metric-ic"><el-icon :size="28"><ChatDotRound /></el-icon></div>
        <div class="metric-body">
          <span class="metric-label">评论（地点 + 攻略）</span>
          <div class="metric-dual">
            <div class="metric-block">
              <span class="metric-block-k">今日</span>
              <span class="metric-block-v">{{ fmt(nz(summary.appCommentToday)) }}</span>
            </div>
            <div class="metric-divider" aria-hidden="true" />
            <div class="metric-block">
              <span class="metric-block-k">累计</span>
              <span class="metric-block-v">{{ fmt(nz(summary.appCommentTotal)) }}</span>
            </div>
          </div>
          <span class="metric-sub">近7日 {{ fmt(nz(summary.appCommentLast7)) }} · 仅正常展示状态评论</span>
        </div>
        <el-icon class="metric-chevron"><ArrowRight /></el-icon>
      </button>
    </div>

    <section class="trend-section">
      <div class="section-head">
        <h2 class="section-title">近 7 日趋势</h2>
        <p class="section-desc">按自然日聚合，与上方四张指标卡口径一致；每项独立折线，便于观察波动。</p>
      </div>
      <div class="trend-grid">
        <article v-for="c in trendMiniCharts" :key="c.key" class="trend-card">
          <header class="trend-card-hd">
            <span class="trend-card-title">{{ c.title }}</span>
            <span class="trend-card-meta"
              >七日合计 <strong>{{ fmt(c.sum) }}</strong></span
            >
          </header>
          <div class="trend-chart-body">
            <svg
              class="trend-svg"
              viewBox="0 0 420 178"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              :aria-label="c.title + ' 近7日折线图'"
            >
              <rect class="trend-chart-bg" x="44" y="18" width="364" height="128" rx="10" />
              <defs>
                <linearGradient :id="'tfill-' + c.key" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" :stop-color="c.c0" stop-opacity="0.38" />
                  <stop offset="55%" :stop-color="c.c1" stop-opacity="0.12" />
                  <stop offset="100%" :stop-color="c.c1" stop-opacity="0.02" />
                </linearGradient>
                <linearGradient :id="'tline-' + c.key" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" :stop-color="c.c0" />
                  <stop offset="100%" :stop-color="c.c1" />
                </linearGradient>
                <filter :id="'tglow-' + c.key" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="2.2" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <g class="trend-grid-lines">
                <line
                  v-for="(gy, gi) in c.gridYs"
                  :key="'g' + gi"
                  x1="46"
                  :y1="gy"
                  x2="406"
                  :y2="gy"
                  class="trend-grid-line"
                />
              </g>
              <g class="trend-y-labels">
                <text
                  v-for="(tk, ti) in c.yTicks"
                  :key="'y' + ti"
                  x="40"
                  :y="tk.y"
                  text-anchor="end"
                  class="trend-y-txt"
                >
                  {{ tk.label }}
                </text>
              </g>
              <path :d="c.areaPath" :fill="'url(#tfill-' + c.key + ')'" stroke="none" />
              <path
                :d="c.linePath"
                fill="none"
                :stroke="'url(#tline-' + c.key + ')'"
                stroke-width="2.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                :filter="'url(#tglow-' + c.key + ')'"
              />
              <g class="trend-dots">
                <circle
                  v-for="(d, di) in c.dots"
                  :key="'d' + di"
                  :cx="d.cx"
                  :cy="d.cy"
                  r="4.8"
                  fill="#fff"
                  :stroke="c.c1"
                  stroke-width="2.2"
                />
              </g>
              <g class="trend-x-labels">
                <text
                  v-for="(xl, xi) in c.xLabels"
                  :key="'x' + xi"
                  :x="xl.x"
                  y="168"
                  text-anchor="middle"
                  class="trend-x-txt"
                >
                  {{ xl.t }}
                </text>
              </g>
            </svg>
          </div>
        </article>
      </div>
    </section>

    <section class="rank-section">
      <div class="section-head">
        <h2 class="section-title">内容热度榜</h2>
        <p class="section-desc">
          按详情页浏览量（<code>user_page_view</code>）排序；浏览量相同时按内容编号稳定排序，保证可排满前五名。每榜固定展示
          <strong>五个名次</strong>，名额不足时显示「虚位以待」。玩转武汉含
          <strong>POI（酒店民宿、特色美食等）+ 特色景点（SCENIC）</strong>。
        </p>
      </div>

      <div class="rank-tri">
        <div
          v-for="lane in rankLanes"
          :key="lane.key"
          :class="['rank-lane', lane.laneClass]"
        >
          <div class="lane-glow" :class="lane.glowClass" aria-hidden="true" />
          <header class="lane-hd">
            <span class="lane-badge" :class="lane.badgeClass">{{ lane.badge }}</span>
            <span class="lane-sub">{{ lane.subtitle }}</span>
          </header>
          <div v-if="!lane.hasData" class="lane-empty">
            <el-empty description="暂无浏览数据" :image-size="72" />
          </div>
          <template v-else>
            <div class="podium">
              <div
                v-for="slot in podiumSlots(lane.padded)"
                :key="'p-' + lane.key + '-' + slot.rank"
                class="podium-slot"
                :class="['podium-slot--' + slot.tier, 'podium-slot--theme-' + lane.theme]"
              >
                <template v-if="slot.item">
                  <div class="p-medal">{{ slot.rank }}</div>
                  <div class="p-ph">
                    <el-image v-if="slot.cover" :src="slot.cover" fit="cover" class="p-img" />
                    <div v-else class="p-ph-fallback">{{ slot.initial }}</div>
                  </div>
                  <div class="p-title" :title="slot.item.title || ''">{{ slot.item.title }}</div>
                  <div class="p-views" :class="'p-views--' + lane.theme">
                    {{ fmt(nz(slot.item.viewCount)) }} <small>次浏览</small>
                  </div>
                </template>
                <template v-else>
                  <div class="p-medal p-medal--muted">{{ slot.rank }}</div>
                  <div class="p-empty">虚位以待</div>
                </template>
              </div>
            </div>
            <div class="rank-rest-compact" :class="'rank-rest-compact--' + lane.theme">
              <div
                v-for="(cell, ri) in lane.padded.slice(3)"
                :key="'rest-' + lane.key + '-' + ri"
                class="rest-row"
                :class="['rest-row--' + lane.theme, { 'rest-row--empty': !cell }]"
              >
                <span class="rest-idx">{{ ri + 4 }}</span>
                <template v-if="cell">
                  <div class="rest-mini">
                    <el-image v-if="coverUrl(cell)" :src="coverUrl(cell)!" fit="cover" class="rest-mini-img" />
                    <div v-else class="rest-mini-fallback">{{ titleInitial(cell.title) }}</div>
                  </div>
                  <div class="rest-line">
                    <span class="rest-name" :title="cell.title || ''">{{ cell.title }}</span>
                    <span class="rest-count" :class="'rest-count--' + lane.theme">
                      {{ fmt(nz(cell.viewCount)) }}<span class="rest-count-suf">次</span>
                    </span>
                  </div>
                </template>
                <template v-else>
                  <div class="rest-mini rest-mini--empty" />
                  <span class="rest-placeholder">虚位以待</span>
                </template>
              </div>
            </div>
          </template>
        </div>
      </div>
    </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, type ComputedRef } from 'vue'
import { useRouter } from 'vue-router'
import { View, StarFilled, Stamp, ChatDotRound, RefreshRight, ArrowRight } from '@element-plus/icons-vue'
import * as api from '@/api/adminStats'
import type {
  ContentViewRankItem,
  ScenicHeatDashboard,
  ScenicStatsSummary,
  ScenicTrendPoint,
} from '@/types/admin'

const router = useRouter()
const loading = ref(false)
const trend = ref<ScenicTrendPoint[]>([])
const summary = reactive<ScenicStatsSummary>({})
const rankPoi = ref<ContentViewRankItem[]>([])
const rankAct = ref<ContentViewRankItem[]>([])
const rankStr = ref<ContentViewRankItem[]>([])

function goDetail(metric: string) {
  router.push({ name: 'wuhan-stats-mini-detail', params: { metric } })
}

function nz(n: unknown): number {
  const v = Number(n)
  return Number.isFinite(v) ? v : 0
}

function fmt(n: number) {
  return (n ?? 0).toLocaleString('zh-CN')
}

/** 纵轴刻度：小量级用一位小数，避免 1、1 重复 */
function axisTickLabel(v: number, maxV: number): string {
  const x = Math.round(v * 10) / 10
  if (maxV > 0 && maxV <= 8 && !Number.isInteger(x)) {
    return x.toFixed(1)
  }
  return fmt(Math.round(v))
}

function shortDay(iso: string) {
  if (!iso || iso.length < 10) return iso
  return iso.slice(5).replace('-', '/')
}

interface MiniChartModel {
  key: string
  title: string
  sum: number
  c0: string
  c1: string
  areaPath: string
  linePath: string
  dots: { cx: number; cy: number }[]
  xLabels: { x: number; t: string }[]
  gridYs: number[]
  yTicks: { y: number; label: string }[]
}

function buildMiniChart(
  points: ScenicTrendPoint[],
  pick: (p: ScenicTrendPoint) => number,
  key: string,
  title: string,
  colors: [string, string],
): MiniChartModel {
  if (!points.length) {
    const pt = 22
    const ih = 120
    const fr = [0, 1 / 3, 2 / 3, 1]
    const gridYs = fr.map((f) => pt + ih * (1 - f))
    return {
      key,
      title,
      sum: 0,
      c0: colors[0],
      c1: colors[1],
      areaPath: '',
      linePath: '',
      dots: [],
      xLabels: [],
      gridYs,
      yTicks: gridYs.map((y) => ({ y: y + 4, label: '0' })),
    }
  }

  const values = points.map((p) => nz(pick(p)))
  const days = points.map((p) => p.day || '')
  const sum = values.reduce((a, b) => a + b, 0)
  const w = 420
  const h = 178
  const pl = 46
  const pr = 14
  const pt = 22
  const pb = 36
  const iw = w - pl - pr
  const ih = h - pt - pb
  const n = Math.max(1, values.length)
  const maxV = Math.max(1, ...values)

  const xs = values.map((_, i) => pl + (n <= 1 ? iw / 2 : (i * iw) / (n - 1)))
  const ys = values.map((v) => pt + ih - (v / maxV) * ih)

  let linePath = ''
  if (n >= 1) {
    linePath = `M ${xs[0]} ${ys[0]}`
    for (let i = 1; i < n; i++) linePath += ` L ${xs[i]} ${ys[i]}`
  }
  const bottom = pt + ih
  const areaPath =
    n >= 1 ? `${linePath} L ${xs[n - 1]} ${bottom} L ${xs[0]} ${bottom} Z` : ''

  const dots = xs.map((cx, i) => ({ cx, cy: ys[i] }))
  const xLabels = xs.map((x, i) => ({ x, t: shortDay(days[i] ?? '') }))

  // 网格线自下而上；刻度值 0 → max 与折线 y = pt + ih - (v/maxV)*ih 一致
  const fr = [0, 1 / 3, 2 / 3, 1]
  const gridYs = fr.map((f) => pt + ih * (1 - f))
  const tickVals = fr.map((f) => maxV * f)
  const yTicks = tickVals.map((v, i) => ({
    y: gridYs[i] + 4,
    label: axisTickLabel(v, maxV),
  }))

  return {
    key,
    title,
    sum,
    c0: colors[0],
    c1: colors[1],
    areaPath,
    linePath,
    dots,
    xLabels,
    gridYs,
    yTicks,
  }
}

const trendMiniCharts = computed(() => {
  const t = trend.value
  return [
    buildMiniChart(t, (p) => nz(p.scenicViews), 'pv', '详情页浏览', ['#38bdf8', '#1d4ed8']),
    buildMiniChart(t, (p) => nz(p.favorites), 'fl', '收藏 + 攻略点赞', ['#fbbf24', '#c2410c']),
    buildMiniChart(t, (p) => nz(p.checkins), 'ck', '地点打卡', ['#34d399', '#047857']),
    buildMiniChart(t, (p) => nz(p.comments), 'cm', '评论', ['#c4b5fd', '#5b21b6']),
  ]
})

function coverUrl(it: ContentViewRankItem | null | undefined) {
  const s = it?.coverImage?.trim()
  return s || ''
}

function titleInitial(title: string | null | undefined) {
  const t = (title || '').trim()
  return t ? t.slice(0, 1) : '—'
}

const RANK_TOP = 5

/** 固定 5 个名次：后端已按浏览量+编号排序；不足补 null，避免并列时界面条数不一致 */
function padRankFive(list: ContentViewRankItem[]): (ContentViewRankItem | null)[] {
  const out: (ContentViewRankItem | null)[] = list.slice(0, RANK_TOP)
  while (out.length < RANK_TOP) out.push(null)
  return out
}

function normalizeRankRow(raw: ContentViewRankItem): ContentViewRankItem {
  return {
    refId: raw.refId != null ? Number(raw.refId) : null,
    refKind: raw.refKind ?? null,
    title: raw.title ?? null,
    coverImage: raw.coverImage ?? null,
    viewCount: Number(raw.viewCount) || 0,
  }
}

function podiumSlots(padded: (ContentViewRankItem | null)[]) {
  const order = [1, 0, 2] as const
  const tiers: ('gold' | 'silver' | 'bronze')[] = ['silver', 'gold', 'bronze']
  return order.map((idx, i) => {
    const item = padded[idx] ?? null
    const rank = idx + 1
    return {
      rank,
      tier: tiers[i],
      item,
      cover: item ? coverUrl(item) : '',
      initial: item ? titleInitial(item.title) : '',
    }
  })
}

type RankLaneTheme = 'wuhan' | 'act' | 'str'

interface RankLaneView {
  key: RankLaneTheme
  laneClass: string
  glowClass: string
  badge: string
  badgeClass: string
  subtitle: string
  theme: RankLaneTheme
  raw: ContentViewRankItem[]
  padded: (ContentViewRankItem | null)[]
  hasData: boolean
}

const rankLanes: ComputedRef<RankLaneView[]> = computed(() => {
  const wuhan = rankPoi.value
  const act = rankAct.value
  const str = rankStr.value
  return [
    {
      key: 'wuhan',
      laneClass: 'rank-lane--wuhan',
      glowClass: '',
      badge: '玩转武汉',
      badgeClass: '',
      subtitle: 'POI 各分类 + 特色景点（SCENIC）详情页浏览',
      theme: 'wuhan',
      raw: wuhan,
      padded: padRankFive(wuhan),
      hasData: wuhan.length > 0,
    },
    {
      key: 'act',
      laneClass: 'rank-lane--act',
      glowClass: 'lane-glow--act',
      badge: '活动日历',
      badgeClass: 'lane-badge--act',
      subtitle: '活动详情',
      theme: 'act',
      raw: act,
      padded: padRankFive(act),
      hasData: act.length > 0,
    },
    {
      key: 'str',
      laneClass: 'rank-lane--str',
      glowClass: 'lane-glow--str',
      badge: '精选攻略',
      badgeClass: 'lane-badge--str',
      subtitle: '攻略详情',
      theme: 'str',
      raw: str,
      padded: padRankFive(str),
      hasData: str.length > 0,
    },
  ]
})

async function load() {
  loading.value = true
  try {
    const dash = (await api.statsScenicHeatDashboard()) as ScenicHeatDashboard
    const s = dash.summary || {}
    Object.assign(summary, s)
    trend.value = (dash.trendLast7Days || []).map((p) => ({
      day: String(p.day || ''),
      scenicViews: nz(p.scenicViews),
      favorites: nz(p.favorites),
      checkins: nz(p.checkins),
      comments: nz(p.comments),
    }))
    rankPoi.value = (dash.rankWuhanPoiByViews || []).map(normalizeRankRow)
    rankAct.value = (dash.rankActivityByViews || []).map(normalizeRankRow)
    rankStr.value = (dash.rankStrategyByViews || []).map(normalizeRankRow)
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

.hero-top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  position: relative;
  z-index: 1;
}

.hero-refresh {
  flex-shrink: 0;
  border-color: rgba(255, 255, 255, 0.55) !important;
  color: #e0f2fe !important;
  background: rgba(15, 23, 42, 0.22) !important;
  font-weight: 600;
}

.hero-refresh:hover {
  border-color: rgba(255, 255, 255, 0.85) !important;
  background: rgba(15, 23, 42, 0.35) !important;
  color: #fff !important;
}

.stats-body {
  min-height: 120px;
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
  flex: 1;
  min-width: 220px;
  max-width: 860px;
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

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}

@media (min-width: 1024px) {
  .metrics-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.metric-card {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 14px;
  padding: 18px 36px 18px 20px;
  border-radius: 16px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    border-color 0.18s ease;
  font: inherit;
  color: inherit;
  width: 100%;
}

.metric-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.1);
  border-color: #bae6fd;
}

.metric-card:focus-visible {
  outline: 2px solid #38bdf8;
  outline-offset: 2px;
}

.metric-chevron {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #cbd5e1;
  font-size: 18px;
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
  align-self: flex-start;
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
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.metric-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.metric-dual {
  display: flex;
  align-items: stretch;
  gap: 12px;
}

.metric-block {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.metric-block-k {
  font-size: 11px;
  color: #94a3b8;
  letter-spacing: 0.06em;
}

.metric-block-v {
  font-size: 20px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
  line-height: 1.15;
}

.metric-divider {
  width: 1px;
  align-self: stretch;
  background: linear-gradient(180deg, transparent, #e2e8f0 12%, #e2e8f0 88%, transparent);
  flex-shrink: 0;
}

.metric-sub {
  font-size: 11px;
  color: #94a3b8;
  line-height: 1.45;
}

/* —— 趋势四图 —— */
.trend-section {
  margin-bottom: 28px;
}

.section-head {
  margin-bottom: 14px;
}

.section-title {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 0.02em;
}

.section-desc {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.55;
}

.section-desc code {
  font-size: 12px;
  padding: 1px 5px;
  border-radius: 4px;
  background: #f1f5f9;
}

.trend-grid {
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 16px;
}

@media (min-width: 900px) {
  .trend-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.trend-card {
  border-radius: 20px;
  background: linear-gradient(165deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.85) inset,
    0 16px 42px rgba(15, 23, 42, 0.07);
  border: 1px solid rgba(226, 232, 240, 0.88);
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.trend-card:hover {
  transform: translateY(-3px);
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.85) inset,
    0 22px 50px rgba(15, 23, 42, 0.12);
}

.trend-card-hd {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 18px 0;
}

.trend-card-title {
  font-size: 15px;
  font-weight: 700;
  color: #1e293b;
}

.trend-card-meta {
  font-size: 12px;
  color: #64748b;
}

.trend-card-meta strong {
  font-variant-numeric: tabular-nums;
  color: #0f172a;
}

.trend-chart-body {
  padding: 6px 12px 10px;
}

.trend-svg {
  width: 100%;
  height: auto;
  display: block;
  min-height: 200px;
}

.trend-chart-bg {
  fill: rgba(248, 250, 252, 0.92);
  stroke: rgba(226, 232, 240, 0.75);
  stroke-width: 1;
}

.trend-grid-line {
  stroke: rgba(226, 232, 240, 0.95);
  stroke-width: 1;
  stroke-dasharray: 3 6;
}

.trend-y-txt {
  font-size: 10px;
  fill: #64748b;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.trend-x-txt {
  font-size: 11px;
  fill: #64748b;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

/* —— 三榜 —— */
.rank-section {
  margin-bottom: 24px;
}

.rank-tri {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

@media (min-width: 1024px) {
  .rank-tri {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: stretch;
  }
}

.rank-lane {
  position: relative;
  border-radius: 20px;
  padding: 18px 16px 20px;
  min-height: 320px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: linear-gradient(180deg, #fff 0%, #f8fafc 100%);
  overflow: hidden;
}

.rank-lane--wuhan {
  box-shadow: 0 16px 44px rgba(16, 185, 129, 0.12);
}
.rank-lane--act {
  box-shadow: 0 16px 44px rgba(245, 158, 11, 0.14);
}
.rank-lane--str {
  box-shadow: 0 16px 44px rgba(139, 92, 246, 0.12);
}

.lane-glow {
  position: absolute;
  inset: -40% -20% auto;
  height: 55%;
  background: radial-gradient(ellipse at 50% 0%, rgba(16, 185, 129, 0.22), transparent 70%);
  pointer-events: none;
}
.lane-glow--act {
  background: radial-gradient(ellipse at 50% 0%, rgba(251, 191, 36, 0.28), transparent 70%);
}
.lane-glow--str {
  background: radial-gradient(ellipse at 50% 0%, rgba(167, 139, 250, 0.28), transparent 70%);
}

.lane-hd {
  position: relative;
  z-index: 1;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lane-badge {
  display: inline-flex;
  align-self: flex-start;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  color: #065f46;
  background: linear-gradient(135deg, #d1fae5, #6ee7b7);
  letter-spacing: 0.04em;
}

.lane-badge--act {
  color: #9a3412;
  background: linear-gradient(135deg, #fef3c7, #fcd34d);
}

.lane-badge--str {
  color: #5b21b6;
  background: linear-gradient(135deg, #ede9fe, #c4b5fd);
}

.lane-sub {
  font-size: 12px;
  color: #64748b;
}

.lane-empty {
  position: relative;
  z-index: 1;
  padding: 24px 0;
}

/* 领奖台 */
.podium {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 10px;
  padding: 8px 4px 4px;
  min-height: 200px;
}

.podium-slot {
  flex: 1;
  max-width: 118px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-radius: 16px;
  padding: 12px 8px 14px;
  min-height: 168px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: rgba(255, 255, 255, 0.92);
}

.podium-slot--gold {
  min-height: 210px;
  transform: scale(1.04);
  border-color: rgba(251, 191, 36, 0.65);
  box-shadow: 0 12px 32px rgba(251, 191, 36, 0.25);
  background: linear-gradient(180deg, #fffbeb 0%, #fff 40%);
}
.podium-slot--silver {
  border-color: #e2e8f0;
}
.podium-slot--bronze {
  border-color: rgba(253, 186, 116, 0.7);
  background: linear-gradient(180deg, #fff7ed 0%, #fff 45%);
}

.p-medal {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 800;
  margin-bottom: 8px;
  color: #fff;
  background: linear-gradient(145deg, #94a3b8, #475569);
}

.podium-slot--gold .p-medal {
  background: linear-gradient(145deg, #fcd34d, #d97706);
}
.podium-slot--bronze .p-medal {
  background: linear-gradient(145deg, #fdba74, #c2410c);
}

.p-medal--muted {
  opacity: 0.45;
}

.p-empty {
  margin-top: 28px;
  font-size: 12px;
  color: #94a3b8;
  font-weight: 600;
}

.p-ph {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 8px;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.12);
}

.p-img {
  width: 56px;
  height: 56px;
  display: block;
}

.p-ph-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  color: #64748b;
  background: linear-gradient(145deg, #f1f5f9, #e2e8f0);
}

.p-title {
  font-size: 12px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 2.6em;
}

.p-views {
  margin-top: 6px;
  font-size: 14px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.p-views--wuhan {
  color: #059669;
}

.p-views--act {
  color: #c2410c;
}

.p-views--str {
  color: #6d28d9;
}

.p-views small {
  font-size: 10px;
  font-weight: 600;
  color: #64748b;
}

/* 第 4、5 名：紧凑辅榜，与领奖台明显分层 */
.rank-rest-compact {
  position: relative;
  z-index: 1;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid rgba(226, 232, 240, 0.95);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rank-rest-compact--wuhan {
  border-top-color: rgba(16, 185, 129, 0.22);
}

.rank-rest-compact--act {
  border-top-color: rgba(251, 191, 36, 0.35);
}

.rank-rest-compact--str {
  border-top-color: rgba(196, 181, 253, 0.45);
}

.rest-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  background: rgba(248, 250, 252, 0.72);
  border: 1px solid rgba(241, 245, 249, 0.95);
}

.rest-row--empty {
  background: rgba(248, 250, 252, 0.45);
}

.rest-idx {
  width: 16px;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: #94a3b8;
  text-align: center;
  line-height: 1.2;
}

.rest-row--wuhan .rest-idx {
  color: #0d9488;
}

.rest-row--act .rest-idx {
  color: #b45309;
}

.rest-row--str .rest-idx {
  color: #7c3aed;
}

.rest-mini {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.rest-mini-img {
  width: 30px;
  height: 30px;
  display: block;
}

.rest-mini-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  background: #e2e8f0;
}

.rest-mini--empty {
  box-shadow: none;
  border: 1px dashed #e2e8f0;
  background: transparent;
}

.rest-line {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rest-name {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.rest-count {
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
  letter-spacing: 0.01em;
}

.rest-count--wuhan {
  color: #059669;
}

.rest-count--act {
  color: #c2410c;
}

.rest-count--str {
  color: #6d28d9;
}

.rest-count-suf {
  font-size: 10px;
  font-weight: 600;
  color: #94a3b8;
  margin-left: 1px;
}

.rest-placeholder {
  flex: 1;
  font-size: 12px;
  font-weight: 500;
  color: #cbd5e1;
}
</style>
