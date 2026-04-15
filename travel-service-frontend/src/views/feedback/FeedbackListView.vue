<template>
  <div class="feedback-page">
    <el-card class="main-card" shadow="hover">
      <template #header>
        <div class="card-head">
          <div class="head-text">
            <h2 class="title">投诉反馈</h2>
            <p class="subtitle">
              填写<strong>公开答复</strong>后工单为「待用户确认」：用户可<strong>满意结案</strong>或<strong>不满意退回</strong>；不满意后请再次答复（本页每约 20 秒自动刷新，亦可切换回标签页触发刷新）。
            </p>
          </div>
        </div>
      </template>

      <div class="filter-panel">
        <el-form :inline="true" class="filters" @submit.prevent>
          <el-form-item label="状态">
            <el-select v-model="status" clearable placeholder="全部" class="filter-status">
              <el-option label="待处理" :value="0" />
              <el-option label="待用户确认" :value="1" />
              <el-option label="已结束" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="关键词">
            <el-input v-model="keyword" clearable placeholder="内容 / 昵称" class="filter-keyword" @keyup.enter="reload" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" class="data-table" border stripe empty-text="暂无投诉反馈">
        <el-table-column prop="id" label="ID" width="50" align="center" />
        <el-table-column prop="userNickname" label="用户" width="80" show-overflow-tooltip align="center"/>
        <el-table-column prop="content" label="投诉内容" min-width="130" show-overflow-tooltip align="center"/>
        <el-table-column label="进度" width="135" align="center">
          <template #default="{ row }">
            <el-tag :type="flowTagType(row)" effect="light" round>{{ flowLabel(row) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="公开答复" min-width="150" show-overflow-tooltip align="center">
          <template #default="{ row }">{{ row.adminReply || '—' }}</template>
        </el-table-column>
        <el-table-column label="用户满意" width="80" align="center">
          <template #default="{ row }">
            <el-tag v-if="userSatisfiedLabel(row) !== '—'" :type="userSatisfiedTagType(row)" effect="plain" round size="small">
              {{ userSatisfiedLabel(row) }}
            </el-tag>
            <span v-else class="cell-muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="不满意说明" min-width="80" show-overflow-tooltip align="center">
          <template #default="{ row }">
            {{ unsatisfiedNoteDisplay(row) }}
          </template>
        </el-table-column>
        <el-table-column label="提交时间" width="140" align="center">
          <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="最近处理" width="140" align="center">
          <template #default="{ row }">{{ formatCnDateTime(row.handledAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="80" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openHandle(row)">处理</el-button>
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
          @current-change="onPageOrSizeChange"
          @size-change="onPageOrSizeChange"
        />
      </div>

      <el-dialog v-model="dlg" :title="`处理反馈 #${patchId}`" width="560px" class="handle-dialog" destroy-on-close @closed="resetPatch">
        <el-alert type="info" :closable="false" show-icon class="dlg-tip">
          <template #default>
            <span>「公开答复」展示在小程序；提交后进入「待用户确认」。用户可<strong>满意结案</strong>或<strong>不满意退回</strong>；退回后请再次填写公开答复。用户满意列：<strong>是</strong>为已确认满意，<strong>否</strong>为曾不满意或已结案但未走满意确认，<strong>—</strong>为尚未表态。</span>
          </template>
        </el-alert>
        <el-form label-position="top" class="dlg-form">
          <el-form-item label="用户投诉原文">
            <el-input :model-value="dlgContent" type="textarea" :rows="3" readonly />
          </el-form-item>
          <el-form-item label="公开答复（用户可见）" required>
            <el-input
              v-model="patch.adminReply"
              type="textarea"
              :rows="4"
              maxlength="2000"
              show-word-limit
              placeholder="例如：感谢您的反馈，我们已安排核实并改进…"
            />
          </el-form-item>
          <el-form-item label="内部备注（仅管理端）">
            <el-input v-model="patch.handleRemark" type="textarea" :rows="2" maxlength="1000" show-word-limit placeholder="可选，不对用户展示" />
          </el-form-item>
          <el-form-item label="工单状态">
            <el-select v-model="patch.status" placeholder="不修改则保持原逻辑" clearable style="width: 100%">
              <el-option label="待处理（0）" :value="0" />
              <el-option label="待用户确认（1）" :value="1" />
              <el-option label="已结束（2）— 直接结案" :value="2" />
            </el-select>
            <p class="field-hint">若填写了公开答复且未选状态，将自动设为「待用户确认」。</p>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="dlg = false">取消</el-button>
          <el-button type="primary" :loading="saving" @click="submitPatch">保存</el-button>
        </template>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import * as api from '@/api/adminFeedback'
import type { Feedback } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const rows = ref<Feedback[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)
const status = ref<number | undefined>()
const keyword = ref('')
const dlg = ref(false)
const patchId = ref(0)
const dlgContent = ref('')
const saving = ref(false)
const patch = reactive<{ adminReply: string; handleRemark: string; status: number | undefined }>({
  adminReply: '',
  handleRemark: '',
  status: undefined,
})

function flowLabel(row: Feedback) {
  const s = row.status
  if (s === 0) {
    const hasReply = !!(row.adminReply && String(row.adminReply).trim())
    if (hasReply && row.userUnsatisfiedAt) return '待处理·不满意退回'
    return '待处理'
  }
  if (s === 1) return '待用户确认'
  if (s === 2) {
    return row.userSatisfied === 1 ? '已结束·用户满意' : '已结束'
  }
  return '—'
}

function unsatisfiedNoteDisplay(row: Feedback) {
  if (!row.userUnsatisfiedAt) return '—'
  const n = row.userUnsatisfiedNote
  if (n && String(n).trim()) return String(n).trim()
  return '（用户未填写补充说明）'
}

/** 是：用户已确认满意结案；否：曾点击不满意，或已结束但未由用户确认满意；—：尚未表态 */
function userSatisfiedLabel(row: Feedback): '是' | '否' | '—' {
  if (row.status === 2 && row.userSatisfied === 1) return '是'
  if (row.userUnsatisfiedAt != null) return '否'
  if (row.status === 2 && row.userSatisfied !== 1) return '否'
  return '—'
}

function userSatisfiedTagType(row: Feedback): 'success' | 'danger' | 'info' {
  const v = userSatisfiedLabel(row)
  if (v === '是') return 'success'
  if (v === '否') return 'danger'
  return 'info'
}

function flowTagType(row: Feedback): 'success' | 'warning' | 'info' | 'danger' {
  const s = row.status
  if (s === 0) {
    const hasReply = !!(row.adminReply && String(row.adminReply).trim())
    if (hasReply && row.userUnsatisfiedAt) return 'danger'
    return 'info'
  }
  if (s === 1) return 'warning'
  if (s === 2) return row.userSatisfied === 1 ? 'success' : 'info'
  return 'info'
}

let pollTimer: ReturnType<typeof setInterval> | null = null

function onPageOrSizeChange() {
  load()
}

async function load(silent = false) {
  if (!silent) loading.value = true
  try {
    const d = await api.feedbackPage({
      page: page.value,
      size: size.value,
      status: status.value,
      keyword: keyword.value || undefined,
    })
    rows.value = d.records
    total.value = d.total
  } finally {
    if (!silent) loading.value = false
  }
}

function onVisibilityChange() {
  if (typeof document === 'undefined') return
  if (document.visibilityState === 'visible' && !dlg.value) {
    load(true)
  }
}

function startPoll() {
  stopPoll()
  pollTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !dlg.value) {
      void load(true)
    }
  }, 20000)
}

function stopPoll() {
  if (pollTimer != null) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function reload() {
  page.value = 1
  load()
}

function openHandle(row: Feedback) {
  patchId.value = row.id!
  dlgContent.value = row.content || ''
  patch.adminReply = row.adminReply || ''
  patch.handleRemark = row.handleRemark || ''
  // 不预填工单状态：未选择时请求体不带 status，后端才会在「有公开答复」时自动设为 1（待用户确认）
  patch.status = undefined
  dlg.value = true
}

function resetPatch() {
  patch.adminReply = ''
  patch.handleRemark = ''
  patch.status = undefined
  dlgContent.value = ''
}

async function submitPatch() {
  const body: { status?: number; handleRemark?: string; adminReply?: string } = {}
  if (patch.handleRemark.trim()) body.handleRemark = patch.handleRemark.trim()
  if (patch.adminReply.trim()) body.adminReply = patch.adminReply.trim()
  if (typeof patch.status === 'number') body.status = patch.status

  if (Object.keys(body).length === 0) {
    ElMessage.warning('请至少填写公开答复、内部备注或选择状态')
    return
  }

  saving.value = true
  try {
    await api.feedbackPatch(patchId.value, body)
    ElMessage.success('已保存')
    dlg.value = false
    await load()
  } catch {
    /* http 层已提示 */
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  load()
  startPoll()
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
})

onUnmounted(() => {
  stopPoll()
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
})
</script>

<style scoped>
.feedback-page {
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

.filter-status {
  width: 160px;
}

.filter-keyword {
  width: 220px;
}

.data-table {
  --el-table-border-color: transparent;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.cell-muted {
  color: #c0c4cc;
  font-size: 13px;
}

.pager {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dlg-tip {
  margin-bottom: 16px;
}

.dlg-form {
  margin-top: 4px;
}

.field-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #909399;
  line-height: 1.45;
}
</style>
