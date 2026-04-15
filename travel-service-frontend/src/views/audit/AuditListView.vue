<template>
  <div class="audit-page">
    <el-card class="main-card" shadow="hover">
      <template #header>
        <div class="card-head">
          <div class="head-text">
            <h2 class="title">操作审计</h2>
            <p class="subtitle">
              记录管理员关键操作，便于排查与合规追溯。动作与资源类型已做中文说明；悬停动作标签可看原始编码。
              <strong>资源编号</strong>为对应业务库表的主键（如投诉反馈即 feedback.id），用于在后台对应功能中定位同一条记录。
            </p>
          </div>
        </div>
      </template>

      <div class="filter-panel">
        <el-form :inline="true" class="filters" @submit.prevent>
          <el-form-item label="管理员 ID">
            <el-input-number v-model="adminUserId" :min="1" :controls="false" placeholder="全部" class="filter-admin" clearable />
          </el-form-item>
          <el-form-item label="资源类型">
            <el-select v-model="resourceType" clearable placeholder="全部" class="filter-resource" filterable>
              <el-option v-for="opt in resourceOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="动作">
            <el-select v-model="action" clearable placeholder="全部" class="filter-action" filterable>
              <el-option v-for="opt in actionOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="timeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
              value-format="YYYY-MM-DD HH:mm:ss"
              class="filter-range"
              :default-time="defaultRangeTime"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
            <el-button @click="resetFilters">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-table v-loading="loading" :data="rows" class="data-table" border stripe empty-text="暂无操作记录" table-layout="fixed">
        <el-table-column prop="id" label="ID" width="68" align="center" />
        <el-table-column label="管理员" min-width="130" align="center">
          <template #default="{ row }">
            <span class="admin-name">{{ auditAdminDisplayName(row) || '（未设置显示名）' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="动作" min-width="130" align="center">
          <template #default="{ row }">
            <el-tooltip :content="row.action" placement="top" :show-after="400">
              <el-tag :type="auditActionTagType(row.action)" effect="light" round size="small" class="tag-tight">
                {{ auditActionLabel(row.action) }}
              </el-tag>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="资源类型" min-width="130" align="center">
          <template #default="{ row }">
            <el-tag :type="auditResourceTagType(row.resourceType)" effect="plain" round size="small" class="tag-tight">
              {{ auditResourceLabel(row.resourceType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column min-width="130" align="left">
          <template #header>
            <span>资源定位</span>
            <el-tooltip content="业务表主键编号，在对应模块中按此编号可打开同一条记录" placement="top">
              <span class="th-hint" aria-label="说明"> ⓘ</span>
            </el-tooltip>
          </template>
          <template #default="{ row }">
            <span class="resource-ref">{{ auditResourceRefLine(row.resourceType, row.resourceId ?? null) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="详情" min-width="100" align="center">
          <template #default="{ row }">
            <template v-if="isAuditDetailEmpty(row.detailJson)">
              <span class="cell-muted">无</span>
            </template>
            <el-button v-else type="primary" link @click="openDetail(row)">查看</el-button>
          </template>
        </el-table-column>
        <el-table-column label="IP" min-width="130" show-overflow-tooltip align="center">
          <template #default="{ row }">
            <span v-if="row.ip" class="mono">{{ row.ip }}</span>
            <span v-else class="cell-muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="时间" min-width="150" align="center">
          <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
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
          @size-change="onPageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailOpen" title="操作详情（JSON）" width="520px" destroy-on-close class="detail-dialog">
      <p v-if="detailMeta" class="detail-meta">{{ detailMeta }}</p>
      <pre class="detail-pre">{{ detailBody }}</pre>
      <template #footer>
        <el-button type="primary" @click="detailOpen = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Search } from '@element-plus/icons-vue'
import * as api from '@/api/adminAudit'
import type { AdminAuditLog } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'
import {
  AUDIT_ACTION_LABELS,
  AUDIT_RESOURCE_LABELS,
  auditAdminDisplayName,
  auditActionLabel,
  auditResourceLabel,
  auditResourceRefLine,
  auditActionTagType,
  auditResourceTagType,
  formatAuditDetailJson,
  isAuditDetailEmpty,
} from '@/utils/auditDisplay'

const loading = ref(false)
const rows = ref<AdminAuditLog[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(20)
const adminUserId = ref<number | undefined>()
const resourceType = ref<string | undefined>()
const action = ref<string | undefined>()
const timeRange = ref<[string, string] | null>(null)

const defaultRangeTime: [Date, Date] = [new Date(2000, 0, 1, 0, 0, 0), new Date(2000, 0, 1, 23, 59, 59)]

const resourceOptions = computed(() =>
  Object.entries(AUDIT_RESOURCE_LABELS).map(([value, label]) => ({ value, label: `${label}（${value}）` })),
)

const actionOptions = computed(() =>
  Object.entries(AUDIT_ACTION_LABELS).map(([value, label]) => ({ value, label: `${label}（${value}）` })),
)

const detailOpen = ref(false)
const detailBody = ref('')
const detailMeta = ref('')

function openDetail(row: AdminAuditLog) {
  detailMeta.value = `${auditActionLabel(row.action)} · ${auditResourceRefLine(row.resourceType, row.resourceId ?? null)}`
  detailBody.value = formatAuditDetailJson(row.detailJson)
  detailOpen.value = true
}

async function load() {
  loading.value = true
  try {
    const range = timeRange.value
    const aid = adminUserId.value
    const d = await api.auditPage({
      page: page.value,
      size: size.value,
      adminUserId: typeof aid === 'number' && !Number.isNaN(aid) ? aid : undefined,
      resourceType: resourceType.value?.trim() || undefined,
      action: action.value?.trim() || undefined,
      startTime: range?.[0],
      endTime: range?.[1],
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

function onPageSizeChange() {
  page.value = 1
  load()
}

function resetFilters() {
  adminUserId.value = undefined
  resourceType.value = undefined
  action.value = undefined
  timeRange.value = null
  reload()
}

onMounted(() => load())
</script>

<style scoped>
.audit-page {
  max-width: 1280px;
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

.filter-admin {
  width: 120px;
}

.filter-resource {
  width: 200px;
}

.filter-action {
  width: 220px;
}

.filter-range {
  width: 340px;
}

.data-table {
  --el-table-border-color: transparent;
  width: 100%;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.data-table :deep(.el-table__body .el-table__cell) {
  vertical-align: middle;
}

.th-hint {
  cursor: help;
  color: #909399;
  font-size: 12px;
  font-weight: 400;
  margin-left: 2px;
}

.admin-name {
  font-weight: 600;
  color: #303133;
  font-size: 13px;
  word-break: break-all;
}

.resource-ref {
  font-size: 13px;
  color: #606266;
  line-height: 1.45;
  word-break: break-word;
}

.tag-tight {
  max-width: 100%;
}

.tag-tight :deep(.el-tag__content) {
  overflow: hidden;
  text-overflow: ellipsis;
}

.cell-muted {
  color: #c0c4cc;
  font-size: 13px;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
  color: #606266;
}

.pager {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.detail-meta {
  margin: 0 0 12px;
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
}

.detail-pre {
  margin: 0;
  padding: 12px 14px;
  background: #f5f7fa;
  border-radius: 8px;
  font-size: 12px;
  line-height: 1.5;
  max-height: 360px;
  overflow: auto;
  border: 1px solid #ebeef5;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
