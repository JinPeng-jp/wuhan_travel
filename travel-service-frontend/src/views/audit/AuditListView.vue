<template>
  <el-card shadow="never">
    <template #header><span>操作审计</span></template>
    <el-form :inline="true">
      <el-form-item label="管理员ID"><el-input-number v-model="adminUserId" :min="1" clearable /></el-form-item>
      <el-form-item label="资源类型"><el-input v-model="resourceType" clearable style="width:120px" /></el-form-item>
      <el-form-item><el-button type="primary" @click="reload">查询</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="rows" border stripe size="small">
      <el-table-column prop="id" label="ID" width="72" />
      <el-table-column prop="adminUserId" label="管理员" width="88" />
      <el-table-column prop="action" label="动作" width="160" />
      <el-table-column prop="resourceType" label="类型" width="100" />
      <el-table-column prop="resourceId" label="资源ID" width="88" />
      <el-table-column prop="detailJson" label="详情" min-width="120" show-overflow-tooltip />
      <el-table-column label="时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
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
import * as api from '@/api/adminAudit'
import type { AdminAuditLog } from '@/api/types'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const rows = ref<AdminAuditLog[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(20)
const adminUserId = ref<number | undefined>()
const resourceType = ref('')

async function load() {
  loading.value = true
  try {
    const d = await api.auditPage({
      page: page.value,
      size: size.value,
      adminUserId: adminUserId.value,
      resourceType: resourceType.value || undefined,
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
