<template>
  <el-card shadow="never">
    <template #header><span>用户管理</span></template>
    <el-form :inline="true">
      <el-form-item label="关键词"><el-input v-model="keyword" clearable style="width:200px" /></el-form-item>
      <el-form-item><el-button type="primary" @click="reload">查询</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="openidMasked" label="OpenID(脱敏)" min-width="140" />
      <el-table-column prop="nickname" label="昵称" />
      <el-table-column label="注册时间" min-width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="88">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '正常' : '封禁' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100">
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
        layout="total, prev, pager, next"
        @current-change="load"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import * as api from '@/api/adminUser'
import type { AdminUserRow } from '@/api/types'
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
.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
