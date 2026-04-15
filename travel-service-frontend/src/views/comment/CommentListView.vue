<template>
  <el-card shadow="never">
    <template #header><span>评论管理</span></template>
    <el-form :inline="true" class="filters">
      <el-form-item label="景点ID"><el-input-number v-model="filters.scenicId" :min="1" clearable /></el-form-item>
      <el-form-item label="用户ID"><el-input-number v-model="filters.userId" :min="1" clearable /></el-form-item>
      <el-form-item label="关键词"><el-input v-model="filters.keyword" clearable style="width:160px" /></el-form-item>
      <el-form-item label="状态">
        <el-select v-model="filters.status" clearable placeholder="全部" style="width:120px">
          <el-option label="正常" :value="1" /><el-option label="屏蔽" :value="2" /><el-option label="已删" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item><el-button type="primary" @click="reload">查询</el-button></el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="id" label="ID" width="72" />
      <el-table-column prop="scenicName" label="景点" width="120" show-overflow-tooltip />
      <el-table-column prop="nickname" label="用户" width="100" />
      <el-table-column prop="content" label="内容" min-width="160" show-overflow-tooltip />
      <el-table-column label="状态" width="72">
        <template #default="{ row }">{{ row.status }}</template>
      </el-table-column>
      <el-table-column prop="officialReply" label="官方回复" width="120" show-overflow-tooltip />
      <el-table-column label="评论时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="回复时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.officialReplyTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openReply(row)">回复</el-button>
          <el-button type="warning" link @click="patchSt(row, 2)">屏蔽</el-button>
          <el-button type="success" link @click="patchSt(row, 1)">恢复</el-button>
          <el-button type="danger" link @click="softDel(row)">软删</el-button>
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
    <el-dialog v-model="replyDlg" title="官方回复" width="480px">
      <el-input v-model="replyText" type="textarea" :rows="4" />
      <template #footer>
        <el-button @click="replyDlg = false">取消</el-button>
        <el-button type="primary" @click="submitReply">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import * as api from '@/api/adminComment'
import type { Comment } from '@/api/types'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const rows = ref<Comment[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive<{ scenicId?: number; userId?: number; keyword: string; status?: number }>({
  keyword: '',
})
const replyDlg = ref(false)
const replyText = ref('')
const replyId = ref<number>()

function params() {
  return {
    page: page.value,
    size: size.value,
    scenicId: filters.scenicId,
    userId: filters.userId,
    keyword: filters.keyword || undefined,
    status: filters.status,
  }
}

async function load() {
  loading.value = true
  try {
    const d = await api.commentPage(params())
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

function openReply(row: Comment) {
  replyId.value = row.id
  replyText.value = row.officialReply || ''
  replyDlg.value = true
}

async function submitReply() {
  if (!replyId.value) return
  await api.commentReply(replyId.value, replyText.value)
  replyDlg.value = false
  await load()
}

async function patchSt(row: Comment, st: number) {
  const tip = st === 2 ? '确定屏蔽？' : '恢复为正常？'
  await ElMessageBox.confirm(tip, '提示', { type: 'warning' })
  await api.commentPatchStatus(row.id!, st, st === 2 ? '管理端屏蔽' : undefined)
  await load()
}

async function softDel(row: Comment) {
  await ElMessageBox.confirm('软删除后小程序不可见', '危险', { type: 'warning' })
  await api.commentSoftDelete(row.id!)
  await load()
}

onMounted(() => load())
</script>

<style scoped>
.filters {
  margin-bottom: 12px;
}
.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
