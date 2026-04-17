<template>
  <div class="comment-panel">
    <div class="filter-panel">
      <el-form :inline="true" class="filters" @submit.prevent>
        <el-form-item label="用户ID">
          <el-input-number v-model="filters.userId" :min="1" controls-position="right" class="filter-num" />
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="filters.keyword" clearable placeholder="评论内容" class="filter-keyword" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable placeholder="全部" class="filter-status">
            <el-option label="正常" :value="1" />
            <el-option label="屏蔽" :value="2" />
            <el-option label="已删除" :value="3" />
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
      empty-text="暂无评论"
    >
      <el-table-column prop="id" label="ID" width="56" align="center" />
      <el-table-column prop="nickname" label="用户" width="90" show-overflow-tooltip align="center" />
      <el-table-column prop="content" label="内容" min-width="140" show-overflow-tooltip align="center" />
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-tooltip v-if="row.status === 2 && row.hiddenReason" :content="row.hiddenReason" placement="top">
            <el-tag :type="statusTagType(row.status)" effect="light" round>
              {{ statusLabel(row.status) }}
            </el-tag>
          </el-tooltip>
          <el-tag v-else :type="statusTagType(row.status)" effect="light" round>
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="officialReply" label="官方回复" min-width="120" show-overflow-tooltip align="center" />
      <el-table-column label="评论时间" width="150" align="center">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="240" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 1" type="primary" link :icon="ChatLineRound" @click="openReply(row)">回复</el-button>
          <el-button v-if="row.status === 1" type="warning" link :icon="Hide" @click="patchSt(row, 2)">屏蔽</el-button>
          <el-button v-if="row.status === 2 || row.status === 3" type="success" link :icon="RefreshRight" @click="patchSt(row, 1)">
            {{ row.status === 2 ? '解除屏蔽' : '恢复展示' }}
          </el-button>
          <el-button v-if="row.status === 1 || row.status === 2" type="danger" link :icon="Delete" @click="softDel(row)">软删</el-button>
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

    <el-dialog v-model="replyDlg" title="官方回复" width="520px" destroy-on-close>
      <el-input v-model="replyText" type="textarea" :rows="5" maxlength="1000" show-word-limit placeholder="输入对用户的公开回复" />
      <template #footer>
        <el-button @click="replyDlg = false">取消</el-button>
        <el-button type="primary" @click="submitReply">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { ElMessageBox } from 'element-plus'
import { Search, ChatLineRound, Hide, RefreshRight, Delete } from '@element-plus/icons-vue'
import * as api from '@/api/adminComment'
import type { CommentNestedHost } from '@/api/adminComment'
import type { Comment } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'

const props = defineProps<{
  host: CommentNestedHost
}>()

const loading = ref(false)
const rows = ref<Comment[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const filters = reactive<{ userId?: number; keyword: string; status?: number }>({
  keyword: '',
})
const replyDlg = ref(false)
const replyText = ref('')
const replyId = ref<number>()

function statusLabel(status: number | null | undefined) {
  if (status === 1) return '正常'
  if (status === 2) return '屏蔽'
  if (status === 3) return '已删除'
  return status != null ? `未知(${status})` : '—'
}

function statusTagType(status: number | null | undefined): 'success' | 'warning' | 'info' | 'danger' {
  if (status === 1) return 'success'
  if (status === 2) return 'warning'
  if (status === 3) return 'info'
  return 'info'
}

function params() {
  return {
    page: page.value,
    size: size.value,
    userId: filters.userId,
    keyword: filters.keyword || undefined,
    status: filters.status,
  }
}

async function load() {
  loading.value = true
  try {
    const d = await api.commentNestedPage(props.host, params())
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
  await api.commentNestedReply(props.host, replyId.value, replyText.value)
  replyDlg.value = false
  await load()
}

async function patchSt(row: Comment, st: number) {
  let tip: string
  if (st === 2) {
    tip = '确定屏蔽该评论？小程序端将不可见。'
  } else if (row.status === 2) {
    tip = '确定解除屏蔽？评论与官方回复将按正常状态对用户展示。'
  } else if (row.status === 3) {
    tip = '确定恢复展示？评论与官方回复将重新对用户可见。'
  } else {
    tip = '确定恢复为正常展示？'
  }
  await ElMessageBox.confirm(tip, '提示', { type: 'warning' })
  await api.commentNestedPatchStatus(props.host, row.id!, st, st === 2 ? '管理端屏蔽' : undefined)
  await load()
}

async function softDel(row: Comment) {
  await ElMessageBox.confirm('软删除后小程序端将不可见', '危险操作', { type: 'warning' })
  await api.commentNestedSoftDelete(props.host, row.id!)
  await load()
}

watch(
  () => props.host,
  () => {
    reload()
  },
  { deep: true },
)

load()
</script>

<style scoped>
.comment-panel {
  padding-top: 8px;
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

.filter-num {
  width: 130px;
}

.filter-keyword {
  width: 200px;
}

.filter-status {
  width: 120px;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
