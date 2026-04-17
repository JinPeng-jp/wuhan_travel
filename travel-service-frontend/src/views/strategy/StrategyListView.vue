<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <div>
            <h2 class="title">精选攻略</h2>
            <p class="sub">草稿与已发布攻略管理</p>
          </div>
          <el-button type="primary" @click="router.push('/strategy/edit/new')">
            <el-icon><Plus /></el-icon>
            新建攻略
          </el-button>
        </div>
      </template>
      <el-form :inline="true" class="filters">
        <el-form-item label="关键词">
          <el-input v-model="filters.keyword" clearable class="w220" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="filters.tag" clearable class="w140" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable placeholder="全部" class="w120">
            <el-option label="发布" :value="1" />
            <el-option label="草稿" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="id" label="ID" width="70" align="center" />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column prop="authorName" label="作者" width="100" />
        <el-table-column prop="likeCount" label="点赞" width="70" align="center" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" round>{{ row.status === 1 ? '发布' : '草稿' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="router.push(`/strategy/edit/${row.id}`)">编辑</el-button>
            <el-button type="warning" link @click="toggle(row)">{{ row.status === 1 ? '下架' : '发布' }}</el-button>
            <el-button type="danger" link @click="remove(row)">删除</el-button>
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
import * as api from '@/api/adminStrategy'
import type { Strategy } from '@/types/admin'

const router = useRouter()
const loading = ref(false)
const rows = ref<Strategy[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive({ keyword: '', tag: '', status: undefined as number | undefined })

async function load() {
  loading.value = true
  try {
    const d = await api.strategyPage({
      page: page.value,
      size: size.value,
      keyword: filters.keyword || undefined,
      tag: filters.tag || undefined,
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

async function toggle(row: Strategy) {
  const next = row.status === 1 ? 0 : 1
  await ElMessageBox.confirm(next === 0 ? '设为草稿？' : '发布攻略？', '提示', { type: 'warning' })
  await api.strategyPatchStatus(row.id!, next)
  await load()
}

async function remove(row: Strategy) {
  await ElMessageBox.confirm('确定删除？有评论时不可删。', '危险', { type: 'warning' })
  await api.strategyDelete(row.id!)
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
.w140 {
  width: 140px;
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
