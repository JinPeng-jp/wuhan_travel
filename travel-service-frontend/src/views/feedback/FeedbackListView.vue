<template>
  <el-card shadow="never">
    <template #header><span>投诉反馈</span></template>
    <el-form :inline="true">
      <el-form-item label="状态">
        <el-select v-model="status" clearable placeholder="全部" style="width:140px">
          <el-option label="待处理" :value="0" /><el-option label="处理中" :value="1" /><el-option label="已关闭" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item><el-button type="primary" @click="reload">查询</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="id" label="ID" width="72" />
      <el-table-column prop="userNickname" label="用户" width="120" />
      <el-table-column prop="content" label="内容" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="88">
        <template #default="{ row }">{{ statusText(row.status) }}</template>
      </el-table-column>
      <el-table-column label="提交时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="处理时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.handledAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button type="primary" link @click="openPatch(row)">处理</el-button>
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
    <el-dialog v-model="dlg" title="更新反馈" width="440px">
      <el-form label-width="88px">
        <el-form-item label="状态">
          <el-select v-model="patch.status" style="width:100%">
            <el-option label="待处理" :value="0" /><el-option label="处理中" :value="1" /><el-option label="已关闭" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注"><el-input v-model="patch.handleRemark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlg = false">取消</el-button>
        <el-button type="primary" @click="submitPatch">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import * as api from '@/api/adminFeedback'
import type { Feedback } from '@/api/types'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const rows = ref<Feedback[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const status = ref<number | undefined>()
const dlg = ref(false)
const patchId = ref(0)
const patch = reactive<{ status: number; handleRemark: string }>({ status: 1, handleRemark: '' })

function statusText(s?: number | null) {
  if (s === 0) return '待处理'
  if (s === 1) return '处理中'
  if (s === 2) return '已关闭'
  return '-'
}

async function load() {
  loading.value = true
  try {
    const d = await api.feedbackPage({
      page: page.value,
      size: size.value,
      status: status.value,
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

function openPatch(row: Feedback) {
  patchId.value = row.id!
  patch.status = row.status ?? 0
  patch.handleRemark = row.handleRemark || ''
  dlg.value = true
}

async function submitPatch() {
  await api.feedbackPatch(patchId.value, { status: patch.status, handleRemark: patch.handleRemark })
  dlg.value = false
  await load()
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
