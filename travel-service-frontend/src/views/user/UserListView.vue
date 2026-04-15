<template>
  <div class="user-list-page">
    <el-card class="main-card" shadow="hover">
      <template #header>
        <div class="card-head">
          <div class="head-text">
            <h2 class="title">用户管理</h2>
            <p class="subtitle">按关键词搜索小程序用户，查看详情、封禁与解封。</p>
          </div>
        </div>
      </template>

      <div class="filter-panel">
        <el-form :inline="true" class="filters" @submit.prevent>
          <el-form-item label="关键词">
            <el-input v-model="keyword" clearable placeholder="OpenID / 昵称" class="filter-keyword" @keyup.enter="reload" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" class="data-table" border stripe empty-text="暂无用户数据">
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column prop="openidMasked" label="OpenID（脱敏）" min-width="140" show-overflow-tooltip />
        <el-table-column prop="nickname" label="昵称" min-width="100" show-overflow-tooltip />
        <el-table-column label="注册时间" min-width="180">
          <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" effect="light" round>
              {{ row.status === 1 ? '正常' : '封禁' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="$router.push('/user/' + row.id)">详情</el-button>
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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import * as api from '@/api/adminUser'
import type { AdminUserRow } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const rows = ref<AdminUserRow[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const keyword = ref('')

async function load() {
  loading.value = true
  try {
    const d = await api.userPage({
      page: page.value,
      size: size.value,
      keyword: keyword.value || undefined,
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

onMounted(() => load())
</script>

<style scoped>
.user-list-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}

.main-card {
  border-radius: 12px;
  border: none;
  overflow: hidden;
}

.card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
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

.filter-keyword {
  width: 240px;
}

.data-table {
  --el-table-border-color: transparent;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.pager {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
