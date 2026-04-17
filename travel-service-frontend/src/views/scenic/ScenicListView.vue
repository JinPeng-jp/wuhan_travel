<template>
  <div class="scenic-page">
    <el-card class="list-card" shadow="hover">
      <template #header>
        <div class="card-head">
          <div class="head-text">
            <h2 class="title">{{ listTitle }}</h2>
            <p class="subtitle">与小程序「玩转武汉 — 特色景点」一致；封面在编辑页上传至 OSS。</p>
          </div>
          <el-button type="primary" @click="goNew">
            <el-icon class="btn-ic"><Plus /></el-icon>
            新建景点
          </el-button>
        </div>
      </template>

      <div class="filter-panel">
        <el-form :inline="true" class="filters" @submit.prevent>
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

      <el-table
        v-loading="loading"
        :data="rows"
        class="data-table"
        border
        stripe
        style="width: 100%"
        empty-text="暂无数据，可新建景点"
      >
        <el-table-column label="序号" type="index" :index="serialIndex" width="64" align="center" />
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column label="封面" width="120" align="center">
          <template #default="{ row }">
            <div v-if="coverThumb(row)" class="cell-thumb-wrap">
              <el-image
                class="cell-thumb"
                :src="coverThumb(row)"
                fit="cover"
                :preview-src-list="[coverThumb(row)]"
                preview-teleported
                hide-on-click-modal
              />
            </div>
            <el-tag v-else type="info" effect="plain" size="small">无图</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="140" show-overflow-tooltip align="center"/>
        <el-table-column prop="location" label="地址" min-width="180" show-overflow-tooltip align="center"/>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
              {{ row.status === 1 ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="收藏人数" width="85" align="center">
          <template #default="{ row }">{{ row.favoriteCount ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="打卡人次" width="85" align="center">
          <template #default="{ row }">{{ row.checkinCount ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="操作" width="300" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="goEdit(row.id!)">编辑</el-button>
            <el-button type="info" link @click="openUserDlg(row, 'favorite')">查看收藏</el-button>
            <el-button type="info" link @click="openUserDlg(row, 'checkin')">查看打卡</el-button>
            <el-button type="warning" link @click="toggleStatus(row)">
              {{ row.status === 1 ? '下架' : '上架' }}
            </el-button>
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

    <el-dialog
      v-model="userDlg.open"
      :title="userDlgTitle"
      width="720px"
      class="user-dlg"
      destroy-on-close
      @closed="resetUserDlg"
    >
      <el-table v-loading="userDlg.loading" :data="userDlg.rows" border stripe max-height="420" class="dlg-table">
        <el-table-column prop="userId" label="用户ID" width="88" />
        <el-table-column prop="nickname" label="昵称" min-width="100" show-overflow-tooltip />
        <el-table-column prop="openidMasked" label="OpenID(脱敏)" min-width="120" show-overflow-tooltip />
        <el-table-column label="时间" width="220">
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
import { computed, reactive, ref, onMounted } from 'vue'
import { formatCnDateTime } from '@/utils/datetime'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import * as scenicApi from '@/api/adminScenic'
import type { ScenicActionUser, ScenicSpot } from '@/types/admin'
import { WUHAN_SCENIC_TITLE } from '@/constants/wuhanMiniAppLabels'

const router = useRouter()
const listTitle = WUHAN_SCENIC_TITLE
const loading = ref(false)
const rows = ref<ScenicSpot[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

const filters = reactive<{ keyword: string; isHot: number | undefined; status: number | undefined }>({
  keyword: '',
  isHot: undefined,
  status: undefined,
})

const userDlg = reactive({
  open: false,
  mode: '' as '' | 'favorite' | 'checkin',
  scenicId: 0,
  scenicName: '',
  loading: false,
  rows: [] as ScenicActionUser[],
  total: 0,
  page: 1,
  size: 10,
})

const userDlgTitle = computed(() => {
  const n = userDlg.scenicName || '景点'
  if (userDlg.mode === 'favorite') return `收藏用户 — ${n}`
  if (userDlg.mode === 'checkin') return `打卡记录 — ${n}`
  return ''
})

function serialIndex(i: number) {
  return (page.value - 1) * size.value + i + 1
}

function coverThumb(row: ScenicSpot) {
  const s = row.coverImages?.trim()
  if (!s) return ''
  return s.split(',')[0].trim() || ''
}

function resetUserDlg() {
  userDlg.mode = ''
  userDlg.scenicId = 0
  userDlg.scenicName = ''
  userDlg.rows = []
  userDlg.total = 0
  userDlg.page = 1
  userDlg.size = 10
}

function openUserDlg(row: ScenicSpot, mode: 'favorite' | 'checkin') {
  if (!row.id) return
  userDlg.mode = mode
  userDlg.scenicId = row.id
  userDlg.scenicName = row.name
  userDlg.page = 1
  userDlg.open = true
  loadUserDlg()
}

async function loadUserDlg() {
  if (!userDlg.open || !userDlg.scenicId || !userDlg.mode) return
  userDlg.loading = true
  try {
    const fn =
      userDlg.mode === 'favorite' ? scenicApi.scenicFavoriteUsersPage : scenicApi.scenicCheckinUsersPage
    const data = await fn(userDlg.scenicId, userDlg.page, userDlg.size)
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

function params() {
  return {
    page: page.value,
    size: size.value,
    keyword: filters.keyword || undefined,
    isHot: filters.isHot,
    status: filters.status,
  }
}

async function load() {
  loading.value = true
  try {
    const data = await scenicApi.scenicPage(params())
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
  router.push('/wuhan/scenic/edit/new')
}

function goEdit(id: number) {
  router.push(`/wuhan/scenic/edit/${id}`)
}

async function toggleStatus(row: ScenicSpot) {
  const next = row.status === 1 ? 0 : 1
  const tip = next === 0 ? '确定下架该景点？小程序端将不可见。' : '确定上架该景点？'
  await ElMessageBox.confirm(tip, '提示', { type: 'warning' })
  await scenicApi.scenicPatchStatus(row.id!, next)
  await load()
}

async function onDelete(row: ScenicSpot) {
  await ElMessageBox.confirm('确定删除？若有收藏/评论/打卡将无法删除。', '危险操作', { type: 'warning' })
  await scenicApi.scenicDelete(row.id!)
  await load()
}

onMounted(() => load())
</script>

<style scoped>
.scenic-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}

.list-card {
  border-radius: 12px;
  border: none;
  overflow: hidden;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.head-text {
  flex: 1;
  min-width: 0;
}

.title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #909399;
}

.btn-ic {
  margin-right: 4px;
  vertical-align: middle;
}

.filter-panel {
  background: #fafbfc;
  border-radius: 10px;
  padding: 12px 16px 4px;
  margin-bottom: 16px;
  border: 1px solid #ebeef5;
}

.filters {
  margin-bottom: 0;
}

.filter-input {
  width: 220px;
}

.filter-select {
  width: 120px;
}

.data-table {
  --el-table-border-color: transparent;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.cell-thumb-wrap {
  display: flex;
  justify-content: center;
}

.cell-thumb {
  width: 72px;
  height: 48px;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.pager {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dlg-pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.dlg-table :deep(.el-table__header th) {
  background: #fafafa;
}
</style>
