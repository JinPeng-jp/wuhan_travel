<template>
  <div class="loc-page">
    <section class="hero">
      <div class="hero-text">
        <p class="hero-kicker">玩转武汉</p>
        <h1 class="hero-title">地点管理</h1>
        <p class="hero-desc">酒店、美食、书房、景点等统一维护；通过<strong>标签</strong>归类，小程序首页仍按原分类入口展示。</p>
      </div>
      <el-button type="primary" size="large" class="hero-btn" @click="goNew">
        <el-icon><Plus /></el-icon>
        新建地点
      </el-button>
    </section>

    <el-card class="panel" shadow="hover">
      <div class="filter-bar">
        <div class="chips">
          <span class="chips-label">快速筛选</span>
          <el-button round size="small" :type="!activeTag ? 'primary' : 'default'" @click="setTag(undefined)">全部</el-button>
          <el-button
            v-for="t in presetTags"
            :key="t.code"
            round
            size="small"
            :type="activeTag === t.code ? 'primary' : 'default'"
            @click="setTag(t.code)"
          >
            {{ t.label }}
          </el-button>
        </div>
        <el-button text type="primary" @click="$router.push('/wuhan/poi-categories')">管理标签</el-button>
      </div>

      <div class="filter-panel">
        <el-form :inline="true" class="filters" @submit.prevent>
          <el-form-item label="标签">
            <el-select v-model="filters.tagCode" clearable placeholder="全部标签" class="tag-sel" @change="onTagSelect">
              <el-option v-for="c in allTags" :key="c.code" :label="`${c.name} (${c.code})`" :value="c.code" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="filters.keyword" clearable placeholder="名称 / 地址" class="filter-input" />
          </el-form-item>
          <el-form-item label="热门">
            <el-select v-model="filters.isHot" clearable placeholder="全部" class="filter-select">
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item label="上架">
            <el-select v-model="filters.status" clearable placeholder="全部" class="filter-select">
              <el-option label="上架" :value="1" />
              <el-option label="下架" :value="0" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" class="data-table" border stripe empty-text="暂无数据">
        <el-table-column label="序号" type="index" :index="serialIndex" width="64" align="center" />
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column label="标签" min-width="188" align="center">
          <template #default="{ row }">
            <div class="tag-wrap">
              <span
                v-for="code in rowTagList(row)"
                :key="code"
                class="tag-chip"
                :class="tagChipToneClass(code)"
                :title="`${tagLabel(code)} (${code})`"
              >
                <span class="tag-chip-dot" aria-hidden="true" />
                <span class="tag-chip-text">{{ tagLabel(code) }}</span>
              </span>
              <span v-if="!rowTagList(row).length" class="muted">—</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="封面" width="108" align="center">
          <template #default="{ row }">
            <el-image v-if="coverThumb(row)" class="cell-thumb" :src="coverThumb(row)" fit="cover" preview-teleported />
            <el-tag v-else type="info" size="small">无图</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="130" show-overflow-tooltip align="center" />
        <el-table-column prop="location" label="地址" min-width="140" show-overflow-tooltip align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" round>{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goEdit(row.id!)">编辑</el-button>
            <el-button type="info" link @click="openUserDlg(row, 'favorite')">收藏</el-button>
            <el-button type="info" link @click="openUserDlg(row, 'checkin')">打卡</el-button>
            <el-button type="warning" link @click="toggleStatus(row)">{{ row.status === 1 ? '下架' : '上架' }}</el-button>
            <el-button type="danger" link @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="load"
          @size-change="load"
        />
      </div>
    </el-card>

    <el-dialog v-model="userDlg.open" :title="userDlgTitle" width="720px" destroy-on-close @closed="resetUserDlg">
      <el-table v-loading="userDlg.loading" :data="userDlg.rows" border stripe max-height="420">
        <el-table-column prop="userId" label="用户ID" width="88" />
        <el-table-column prop="nickname" label="昵称" min-width="100" show-overflow-tooltip />
        <el-table-column prop="openidMasked" label="OpenID(脱敏)" min-width="120" show-overflow-tooltip />
        <el-table-column label="时间" width="200">
          <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
        </el-table-column>
      </el-table>
      <div class="dlg-pager">
        <el-pagination
          v-model:current-page="userDlg.page"
          v-model:page-size="userDlg.size"
          :total="userDlg.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          background
          @current-change="loadUserDlg"
          @size-change="onUserDlgSizeChange"
        />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import * as poiApi from '@/api/adminPoi'
import * as catApi from '@/api/adminPoiCategory'
import type { PoiSpot, PoiCategory, ScenicActionUser } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'
import { WUHAN_POI_CATEGORY_LABELS, WUHAN_POI_CATEGORY_ORDER } from '@/constants/wuhanMiniAppLabels'

const route = useRoute()
const router = useRouter()

const presetTags = WUHAN_POI_CATEGORY_ORDER.map((code) => ({
  code,
  label: WUHAN_POI_CATEGORY_LABELS[code] ?? code,
}))

const allTags = ref<PoiCategory[]>([])
const loading = ref(false)
const rows = ref<PoiSpot[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive<{ tagCode: string | undefined; keyword: string; isHot: number | undefined; status: number | undefined }>({
  tagCode: undefined,
  keyword: '',
  isHot: undefined,
  status: undefined,
})

const activeTag = computed(() => filters.tagCode)

function setTag(code: string | undefined) {
  filters.tagCode = code
  reload()
}

function onTagSelect() {
  reload()
}

function serialIndex(i: number) {
  return (page.value - 1) * size.value + i + 1
}

function coverThumb(row: PoiSpot) {
  const s = row.coverImages?.trim()
  if (!s) return ''
  return s.split(',')[0].trim() || ''
}

function rowTagList(row: PoiSpot) {
  if (row.tagCodes?.length) return row.tagCodes
  if (row.tagsJoined) return row.tagsJoined.split(',').map((s) => s.trim()).filter(Boolean)
  if (row.categoryCode) return [row.categoryCode]
  return []
}

function tagLabel(code: string) {
  return WUHAN_POI_CATEGORY_LABELS[code] ?? code
}

/** 与品类对应的视觉分组，未知 code 使用 slate */
function tagChipToneClass(code: string): string {
  const map: Record<string, string> = {
    SCENIC: 'tone-emerald',
    HOTEL: 'tone-indigo',
    LIBRARY: 'tone-amber',
    FOOD: 'tone-rose',
    SHOP: 'tone-pink',
    MUSEUM: 'tone-violet',
    PARK: 'tone-green',
    SHOW: 'tone-cyan',
  }
  return map[code.toUpperCase()] ?? 'tone-slate'
}

const userDlg = reactive({
  open: false,
  mode: '' as '' | 'favorite' | 'checkin',
  poiId: 0,
  poiName: '',
  loading: false,
  rows: [] as ScenicActionUser[],
  total: 0,
  page: 1,
  size: 10,
})

const userDlgTitle = computed(() => {
  const n = userDlg.poiName || '地点'
  if (userDlg.mode === 'favorite') return `收藏用户 — ${n}`
  if (userDlg.mode === 'checkin') return `打卡记录 — ${n}`
  return ''
})

function resetUserDlg() {
  userDlg.mode = ''
  userDlg.poiId = 0
  userDlg.poiName = ''
  userDlg.rows = []
  userDlg.total = 0
  userDlg.page = 1
}

function openUserDlg(row: PoiSpot, mode: 'favorite' | 'checkin') {
  if (!row.id) return
  userDlg.mode = mode
  userDlg.poiId = row.id
  userDlg.poiName = row.name
  userDlg.page = 1
  userDlg.open = true
  loadUserDlg()
}

async function loadUserDlg() {
  if (!userDlg.open || !userDlg.poiId || !userDlg.mode) return
  userDlg.loading = true
  try {
    const fn = userDlg.mode === 'favorite' ? poiApi.poiFavoriteUsersPage : poiApi.poiCheckinUsersPage
    const data = await fn(userDlg.poiId, userDlg.page, userDlg.size)
    userDlg.rows = data.records
    userDlg.total = data.total
  } finally {
    userDlg.loading = false
  }
}

function onUserDlgSizeChange() {
  userDlg.page = 1
  loadUserDlg()
}

async function loadTags() {
  allTags.value = await catApi.poiCategoryList()
}

async function load() {
  loading.value = true
  try {
    const data = await poiApi.poiPage({
      tagCode: filters.tagCode || undefined,
      page: page.value,
      size: size.value,
      keyword: filters.keyword || undefined,
      isHot: filters.isHot,
      status: filters.status,
    })
    rows.value = data.records
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function reload() {
  page.value = 1
  load()
}

function goNew() {
  const q = filters.tagCode ? { tag: filters.tagCode } : {}
  router.push({ path: '/wuhan/locations/edit/new', query: q })
}

function goEdit(id: number) {
  const q = filters.tagCode ? { tag: filters.tagCode } : {}
  router.push({ path: `/wuhan/locations/edit/${id}`, query: q })
}

async function toggleStatus(row: PoiSpot) {
  const next = row.status === 1 ? 0 : 1
  await ElMessageBox.confirm(next === 0 ? '确定下架？' : '确定上架？', '提示', { type: 'warning' })
  await poiApi.poiPatchStatus(row.id!, next)
  await load()
}

async function onDelete(row: PoiSpot) {
  await ElMessageBox.confirm('确定删除？若有收藏/评论/打卡将无法删除。', '危险操作', { type: 'warning' })
  await poiApi.poiDelete(row.id!)
  await load()
}

function syncQueryFromRoute() {
  const t = route.query.tag
  if (typeof t === 'string' && t) {
    filters.tagCode = t.toUpperCase()
  }
}

watch(
  () => route.query.tag,
  () => {
    syncQueryFromRoute()
    reload()
  },
)

onMounted(async () => {
  await loadTags()
  syncQueryFromRoute()
  load()
})
</script>

<style scoped>
.loc-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 4px 4px 36px;
}

.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  padding: 24px 26px;
  border-radius: 18px;
  background: linear-gradient(125deg, #0f172a 0%, #1e3a5f 45%, #134e4a 100%);
  color: #f8fafc;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.2);
}

.hero-text {
  flex: 1;
  min-width: 220px;
}

.hero-kicker {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  opacity: 0.85;
}

.hero-title {
  margin: 0 0 10px;
  font-size: 26px;
  font-weight: 700;
}

.hero-desc {
  margin: 0;
  max-width: 640px;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.9;
}

.hero-btn {
  border-radius: 12px;
  padding: 12px 22px;
  font-weight: 600;
}

.panel {
  border-radius: 16px;
  border: none;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.chips :deep(.el-button.is-round) {
  border-radius: 999px;
  font-weight: 500;
  padding: 6px 14px;
}

.chips :deep(.el-button--default.is-round) {
  border-color: #e2e8f0;
  background: #fff;
  color: #475569;
}

.chips :deep(.el-button--default.is-round:hover) {
  border-color: #bae6fd;
  color: #0369a1;
  background: #f0f9ff;
}

.chips-label {
  font-size: 13px;
  color: #64748b;
  margin-right: 4px;
}

.filter-panel {
  background: #f8fafc;
  border-radius: 12px;
  padding: 12px 14px 4px;
  margin-bottom: 16px;
  border: 1px solid #e2e8f0;
}

.filter-input {
  width: 200px;
}

.filter-select,
.tag-sel {
  width: 200px;
}

.data-table :deep(.el-table__header th) {
  background: #f1f5f9 !important;
  font-weight: 600;
}

.cell-thumb {
  width: 72px;
  height: 48px;
  border-radius: 8px;
}

.tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  align-items: center;
  padding: 6px 4px;
  min-height: 40px;
}

.tag-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.3;
  border: 1px solid transparent;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.tag-chip:hover {
  transform: translateY(-1px);
  box-shadow:
    0 6px 14px rgba(15, 23, 42, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.tag-chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85);
}

/* 色系：浅色渐变底 + 语义色描边与圆点 */
.tag-chip.tone-emerald {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  color: #047857;
  border-color: rgba(16, 185, 129, 0.38);
}
.tag-chip.tone-emerald .tag-chip-dot {
  background: #10b981;
}

.tag-chip.tone-indigo {
  background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
  color: #4338ca;
  border-color: rgba(99, 102, 241, 0.38);
}
.tag-chip.tone-indigo .tag-chip-dot {
  background: #6366f1;
}

.tag-chip.tone-amber {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  color: #b45309;
  border-color: rgba(245, 158, 11, 0.4);
}
.tag-chip.tone-amber .tag-chip-dot {
  background: #f59e0b;
}

.tag-chip.tone-rose {
  background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
  color: #be123c;
  border-color: rgba(244, 63, 94, 0.35);
}
.tag-chip.tone-rose .tag-chip-dot {
  background: #f43f5e;
}

.tag-chip.tone-pink {
  background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
  color: #9d174d;
  border-color: rgba(236, 72, 153, 0.35);
}
.tag-chip.tone-pink .tag-chip-dot {
  background: #ec4899;
}

.tag-chip.tone-violet {
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  color: #5b21b6;
  border-color: rgba(139, 92, 246, 0.38);
}
.tag-chip.tone-violet .tag-chip-dot {
  background: #8b5cf6;
}

.tag-chip.tone-green {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  color: #166534;
  border-color: rgba(34, 197, 94, 0.38);
}
.tag-chip.tone-green .tag-chip-dot {
  background: #22c55e;
}

.tag-chip.tone-cyan {
  background: linear-gradient(135deg, #ecfeff 0%, #cffafe 100%);
  color: #0e7490;
  border-color: rgba(6, 182, 212, 0.38);
}
.tag-chip.tone-cyan .tag-chip-dot {
  background: #06b6d4;
}

.tag-chip.tone-slate {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #475569;
  border-color: rgba(148, 163, 184, 0.45);
}
.tag-chip.tone-slate .tag-chip-dot {
  background: #64748b;
}

.muted {
  color: #cbd5e1;
  font-size: 13px;
}

.pager,
.dlg-pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
