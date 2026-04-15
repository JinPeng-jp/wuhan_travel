<template>
  <el-card shadow="never">
    <template #header>
      <div class="card-head">
        <span>景点列表</span>
        <el-button type="primary" @click="goNew">新建景点</el-button>
      </div>
    </template>
    <el-form :inline="true" class="filters" @submit.prevent>
      <el-form-item label="关键词">
        <el-input v-model="filters.keyword" clearable placeholder="名称/地址" style="width: 200px" />
      </el-form-item>
      <el-form-item label="热门">
        <el-select v-model="filters.isHot" clearable placeholder="全部" style="width: 120px">
          <el-option label="是" :value="1" />
          <el-option label="否" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item label="上架">
        <el-select v-model="filters.status" clearable placeholder="全部" style="width: 120px">
          <el-option label="上架" :value="1" />
          <el-option label="下架" :value="0" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="reload">查询</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="rows" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="72" />
      <el-table-column prop="name" label="名称" min-width="140" show-overflow-tooltip />
      <el-table-column prop="location" label="地址" min-width="180" show-overflow-tooltip />
      <el-table-column label="热门" width="72">
        <template #default="{ row }">{{ row.isHot === 1 ? '是' : '否' }}</template>
      </el-table-column>
      <el-table-column label="状态" width="88">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sortWeight" label="权重" width="80" />
      <el-table-column label="收藏人数" width="96" align="center">
        <template #default="{ row }">{{ row.favoriteCount ?? 0 }}</template>
      </el-table-column>
      <el-table-column label="打卡人次" width="96" align="center">
        <template #default="{ row }">{{ row.checkinCount ?? 0 }}</template>
      </el-table-column>
      <el-table-column label="操作" width="380" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="goEdit(row.id!)">编辑</el-button>
          <el-button type="info" link @click="openUserDlg(row, 'favorite')">查看收藏</el-button>
          <el-button type="info" link @click="openUserDlg(row, 'checkin')">查看打卡</el-button>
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
        @current-change="load"
        @size-change="load"
      />
    </div>

    <el-dialog
      v-model="userDlg.open"
      :title="userDlgTitle"
      width="720px"
      destroy-on-close
      @closed="resetUserDlg"
    >
      <el-table v-loading="userDlg.loading" :data="userDlg.rows" border stripe max-height="420">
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
          @current-change="loadUserDlg"
          @size-change="onUserDlgSizeChange"
        />
      </div>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue'
import { formatCnDateTime } from '@/utils/datetime'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import * as scenicApi from '@/api/adminScenic'
import type { ScenicActionUser, ScenicSpot } from '@/api/types'

const router = useRouter()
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
  router.push('/scenic/edit/new')
}

function goEdit(id: number) {
  router.push(`/scenic/edit/${id}`)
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
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.filters {
  margin-bottom: 12px;
}
.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
.dlg-pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
