<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <div>
            <h2 class="title">活动日历</h2>
            <p class="sub">维护首页与日历活动数据</p>
          </div>
          <el-button type="primary" @click="router.push('/activity/edit/new')">
            <el-icon><Plus /></el-icon>
            新建活动
          </el-button>
        </div>
      </template>
      <el-form :inline="true" class="filters">
        <el-form-item label="关键词">
          <el-input v-model="filters.keyword" clearable class="w220" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable placeholder="全部" class="w120">
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="title" label="标题" min-width="160" show-overflow-tooltip />
        <el-table-column label="举办星期" width="108" align="center">
          <template #default="{ row }">{{ weekdayCol(row) }}</template>
        </el-table-column>
        <el-table-column prop="venueName" label="场地" min-width="120" show-overflow-tooltip />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" round>{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="router.push(`/activity/edit/${row.id}`)">编辑</el-button>
            <el-button type="warning" link @click="toggle(row)">{{ row.status === 1 ? '下架' : '上架' }}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="size"
          :total="total"
          layout="total, prev, pager, next"
          background
          @current-change="load"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import * as api from '@/api/adminActivity'
import type { Activity } from '@/types/admin'

const router = useRouter()
const loading = ref(false)
const rows = ref<Activity[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive({ keyword: '', status: undefined as number | undefined })

async function load() {
  loading.value = true
  try {
    const d = await api.activityPage({
      page: page.value,
      size: size.value,
      keyword: filters.keyword || undefined,
      status: filters.status,
    })
    rows.value = d.records
    total.value = d.total
  } finally {
    loading.value = false
  }
}

function reload() {
  page.value = 1
  load()
}

const WD = ['一', '二', '三', '四', '五', '六', '日']

function weekdayCol(row: Activity) {
  const w = row.cycleWeekday
  if (w != null && w >= 1 && w <= 7) return `每周${WD[w - 1]}`
  if (row.eventDate) return row.eventDate
  return '—'
}

async function toggle(row: Activity) {
  const next = row.status === 1 ? 0 : 1
  await ElMessageBox.confirm(next === 0 ? '下架该活动？' : '上架？', '提示', { type: 'warning' })
  await api.activityPatchStatus(row.id!, next)
  await load()
}

onMounted(() => load())
</script>

<style scoped>
.page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}
.card {
  border-radius: 12px;
  border: none;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}
.title {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 600;
}
.sub {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
.filters {
  margin-bottom: 16px;
}
.w220 {
  width: 220px;
}
.w120 {
  width: 120px;
}
.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
