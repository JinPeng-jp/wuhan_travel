<template>
  <div class="cat-page">
    <section class="hero">
      <div class="hero-text">
        <p class="hero-kicker">玩转武汉</p>
        <h1 class="hero-title">标签管理</h1>
        <p class="hero-desc">
          标签即小程序首页各分类入口的 <code>categoryCode</code>；地点可绑定多个标签。新增后请在
          <el-link type="primary" class="hero-link" @click="$router.push('/wuhan/locations')">地点管理</el-link>
          中勾选。
        </p>
      </div>
      <el-button type="primary" size="large" class="hero-btn" @click="openCreate">
        <el-icon><Plus /></el-icon>
        新增标签
      </el-button>
    </section>

    <el-card class="panel" shadow="hover">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">全部标签</h2>
          <p class="panel-sub">展示名、排序权重、图标与地图针、启用状态；Code 创建后不可改。可使用上移/下移快速调整列表顺序。</p>
        </div>
      </div>

      <el-table v-loading="loading" :data="rows" class="data-table" border stripe empty-text="暂无标签">
        <el-table-column label="序号" type="index" width="64" align="center" />
        <el-table-column prop="code" label="Code" width="132" align="center">
          <template #default="{ row }">
            <span class="code-pill">{{ row.code }}</span>
          </template>
        </el-table-column>
        <el-table-column label="标签名称" min-width="200" align="center">
          <template #default="{ row }">
            <div class="name-cell">
              <span class="tag-chip" :class="tagChipToneClass(row.code)" :title="`${row.name} (${row.code})`">
                <span class="tag-chip-dot" aria-hidden="true" />
                <span class="tag-chip-text">{{ row.name }}</span>
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序权重" width="108" align="center">
          <template #default="{ row }">
            <span class="sort-val">{{ row.sortOrder ?? '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="调整顺序" width="120" align="center">
          <template #default="{ $index }">
            <div class="order-btns">
              <el-tooltip content="上移（更靠前）" placement="top">
                <el-button
                  :disabled="$index === 0 || orderBusy"
                  circle
                  size="small"
                  class="order-btn"
                  @click="moveUp($index)"
                >
                  <el-icon><ArrowUp /></el-icon>
                </el-button>
              </el-tooltip>
              <el-tooltip content="下移（更靠后）" placement="top">
                <el-button
                  :disabled="$index >= rows.length - 1 || orderBusy"
                  circle
                  size="small"
                  class="order-btn"
                  @click="moveDown($index)"
                >
                  <el-icon><ArrowDown /></el-icon>
                </el-button>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="96" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small" round effect="light">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="createDlg"
      class="tag-dialog"
      width="560px"
      destroy-on-close
      align-center
      :show-close="true"
      @closed="resetCreate"
    >
      <template #header>
        <div class="dlg-head">
          <div class="dlg-head-badge">新建</div>
          <div class="dlg-head-text">
            <div class="dlg-title">新增标签</div>
            <div class="dlg-sub">将出现在小程序分类与后台筛选中</div>
          </div>
        </div>
      </template>
      <div class="dlg-body">
        <el-form ref="createFormRef" :model="create" :rules="createRules" label-position="top" class="dlg-form">
          <el-form-item label="Code" prop="code">
            <el-input v-model="create.code" maxlength="32" show-word-limit placeholder="如 FOOD、MY_TAG" size="large" />
            <p class="hint">大写字母开头，仅含大写字母、数字、下划线；与小程序跳转参数一致。</p>
          </el-form-item>
          <el-form-item label="展示名" prop="name">
            <el-input v-model="create.name" maxlength="64" show-word-limit placeholder="小程序与后台列表显示" size="large" />
          </el-form-item>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="排序权重">
                <el-input-number v-model="create.sortOrder" :min="0" :max="999999" controls-position="right" class="wfull" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="启用">
                <div class="switch-row">
                  <el-switch v-model="create.status" :active-value="1" :inactive-value="0" size="large" />
                  <span class="switch-hint">{{ create.status === 1 ? '前台可见' : '前台隐藏' }}</span>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="图标 URL">
            <el-input v-model="create.iconUrl" type="textarea" :rows="2" placeholder="可选，列表或小图标用" />
          </el-form-item>
          <el-form-item label="地图图标 URL">
            <el-input v-model="create.mapIconUrl" type="textarea" :rows="2" placeholder="可选，小程序地图针图" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dlg-footer">
          <el-button size="large" round @click="createDlg = false">取消</el-button>
          <el-button type="primary" size="large" round :loading="createSaving" @click="submitCreate">创建</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="dlg" class="tag-dialog" width="560px" destroy-on-close align-center :show-close="true">
      <template #header>
        <div class="dlg-head">
          <div class="dlg-head-badge muted">编辑</div>
          <div class="dlg-head-text">
            <div class="dlg-title">编辑标签</div>
            <div class="dlg-sub">{{ edit?.name }}（{{ edit?.code }}）</div>
          </div>
        </div>
      </template>
      <div v-if="edit" class="dlg-body">
        <el-form label-position="top" class="dlg-form">
          <el-form-item label="Code">
            <el-input :model-value="edit.code" disabled size="large" class="code-readonly" />
          </el-form-item>
          <el-form-item label="展示名">
            <el-input v-model="edit.name" maxlength="64" show-word-limit size="large" />
          </el-form-item>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="排序权重">
                <el-input-number v-model="edit.sortOrder" :min="0" controls-position="right" class="wfull" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="启用">
                <div class="switch-row">
                  <el-switch v-model="edit.status" :active-value="1" :inactive-value="0" size="large" />
                  <span class="switch-hint">{{ edit.status === 1 ? '前台可见' : '前台隐藏' }}</span>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="图标 URL">
            <el-input v-model="edit.iconUrl" type="textarea" :rows="2" />
          </el-form-item>
          <el-form-item label="地图图标 URL">
            <el-input v-model="edit.mapIconUrl" type="textarea" :rows="2" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dlg-footer">
          <el-button size="large" round @click="dlg = false">取消</el-button>
          <el-button type="primary" size="large" round :loading="saving" @click="save">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import * as api from '@/api/adminPoiCategory'
import type { PoiCategory } from '@/types/admin'

const loading = ref(false)
const orderBusy = ref(false)
const rows = ref<PoiCategory[]>([])
const dlg = ref(false)
const edit = ref<PoiCategory | null>(null)
const saving = ref(false)

const createDlg = ref(false)
const createFormRef = ref<FormInstance>()
const createSaving = ref(false)
const create = reactive({
  code: '',
  name: '',
  sortOrder: 0,
  iconUrl: '',
  mapIconUrl: '',
  status: 1 as 0 | 1,
})

const createRules: FormRules = {
  code: [
    { required: true, message: '必填', trigger: 'blur' },
    {
      pattern: /^[A-Z][A-Z0-9_]{1,31}$/,
      message: '须以大写字母开头，2–32 位大写、数字、下划线',
      trigger: 'blur',
    },
  ],
  name: [{ required: true, message: '必填', trigger: 'blur' }],
}

/** 与地点管理列表中标签 chip 色系一致 */
function tagChipToneClass(code: string): string {
  const map: Record<string, string> = {
    SCENIC: 'tone-emerald',
    HOTEL: 'tone-indigo',
    LIBRARY: 'tone-amber',
    FOOD: 'tone-rose',
    SHOP: 'tone-pink',
    MUSEUM: 'tone-violet',
    PARK: 'tone-green',
    SHOW: 'tone-cyan',
  }
  return map[code.toUpperCase()] ?? 'tone-slate'
}

function resetCreate() {
  create.code = ''
  create.name = ''
  create.sortOrder = 0
  create.iconUrl = ''
  create.mapIconUrl = ''
  create.status = 1
  createFormRef.value?.clearValidate()
}

function openCreate() {
  resetCreate()
  createDlg.value = true
}

async function load() {
  loading.value = true
  try {
    rows.value = await api.poiCategoryList()
  } finally {
    loading.value = false
  }
}

function openEdit(row: PoiCategory) {
  edit.value = { ...row }
  dlg.value = true
}

/** 列表按 sort_order DESC；上移即与上一行交换权重，在后台仍保持同一套排序规则 */
async function swapSortOrder(a: PoiCategory, b: PoiCategory) {
  const aOrder = a.sortOrder ?? 0
  const bOrder = b.sortOrder ?? 0
  const nextA: PoiCategory = {
    ...a,
    sortOrder: bOrder,
    name: a.name,
    iconUrl: a.iconUrl ?? undefined,
    mapIconUrl: a.mapIconUrl ?? undefined,
    status: a.status ?? 1,
  }
  const nextB: PoiCategory = {
    ...b,
    sortOrder: aOrder,
    name: b.name,
    iconUrl: b.iconUrl ?? undefined,
    mapIconUrl: b.mapIconUrl ?? undefined,
    status: b.status ?? 1,
  }
  await api.poiCategoryUpdate(a.code, nextA)
  await api.poiCategoryUpdate(b.code, nextB)
}

async function moveUp(index: number) {
  if (index <= 0 || orderBusy.value) return
  const a = rows.value[index - 1]
  const b = rows.value[index]
  if (!a?.code || !b?.code) return
  orderBusy.value = true
  try {
    await swapSortOrder(a, b)
    ElMessage.success('已上移')
    await load()
  } catch {
    ElMessage.error('调整失败，请重试')
  } finally {
    orderBusy.value = false
  }
}

async function moveDown(index: number) {
  if (index >= rows.value.length - 1 || orderBusy.value) return
  const a = rows.value[index]
  const b = rows.value[index + 1]
  if (!a?.code || !b?.code) return
  orderBusy.value = true
  try {
    await swapSortOrder(a, b)
    ElMessage.success('已下移')
    await load()
  } catch {
    ElMessage.error('调整失败，请重试')
  } finally {
    orderBusy.value = false
  }
}

async function save() {
  if (!edit.value) return
  saving.value = true
  try {
    await api.poiCategoryUpdate(edit.value.code, edit.value)
    ElMessage.success('已保存')
    dlg.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function submitCreate() {
  await createFormRef.value?.validate().catch(() => Promise.reject())
  createSaving.value = true
  try {
    const body: PoiCategory = {
      code: create.code.trim().toUpperCase(),
      name: create.name.trim(),
      sortOrder: create.sortOrder,
      status: create.status,
      iconUrl: create.iconUrl.trim() || undefined,
      mapIconUrl: create.mapIconUrl.trim() || undefined,
    }
    await api.poiCategoryCreate(body)
    ElMessage.success('标签已创建')
    createDlg.value = false
    await load()
  } finally {
    createSaving.value = false
  }
}

onMounted(() => load())
</script>

<style scoped>
.cat-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 4px 4px 36px;
}

.hero {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 20px;
  padding: 24px 26px;
  border-radius: 18px;
  background: linear-gradient(125deg, #0f172a 0%, #1e3a5f 45%, #134e4a 100%);
  color: #f8fafc;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.2);
}

.hero-text {
  flex: 1;
  min-width: 220px;
}

.hero-kicker {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  opacity: 0.85;
}

.hero-title {
  margin: 0 0 10px;
  font-size: 26px;
  font-weight: 700;
}

.hero-desc {
  margin: 0;
  max-width: 640px;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.9;
}

.hero-desc code {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.45);
}

.hero-link {
  font-weight: 600;
  vertical-align: baseline;
}

.hero-link :deep(.el-link__inner) {
  color: #7dd3fc !important;
}

.hero-btn {
  border-radius: 12px;
  padding: 12px 22px;
  font-weight: 600;
}

.panel {
  border-radius: 16px;
  border: none;
}

.panel-head {
  margin-bottom: 16px;
}

.panel-title {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 600;
  color: #0f172a;
}

.panel-sub {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  line-height: 1.55;
}

.data-table :deep(.el-table__header th) {
  background: #f1f5f9 !important;
  font-weight: 600;
}

.code-pill {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  letter-spacing: 0.04em;
  color: #334155;
  background: linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%);
  border: 1px solid #cbd5e1;
}

.name-cell {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 8px 4px;
  min-height: 48px;
}

.tag-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px 6px 11px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.35;
  border: 1px solid transparent;
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.06),
    inset 0 1px 0 rgba(255, 255, 255, 0.65);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.tag-chip:hover {
  transform: translateY(-1px);
  box-shadow:
    0 6px 14px rgba(15, 23, 42, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.tag-chip-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85);
}

.tag-chip.tone-emerald {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  color: #047857;
  border-color: rgba(16, 185, 129, 0.38);
}
.tag-chip.tone-emerald .tag-chip-dot {
  background: #10b981;
}

.tag-chip.tone-indigo {
  background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
  color: #4338ca;
  border-color: rgba(99, 102, 241, 0.38);
}
.tag-chip.tone-indigo .tag-chip-dot {
  background: #6366f1;
}

.tag-chip.tone-amber {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  color: #b45309;
  border-color: rgba(245, 158, 11, 0.4);
}
.tag-chip.tone-amber .tag-chip-dot {
  background: #f59e0b;
}

.tag-chip.tone-rose {
  background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
  color: #be123c;
  border-color: rgba(244, 63, 94, 0.35);
}
.tag-chip.tone-rose .tag-chip-dot {
  background: #f43f5e;
}

.tag-chip.tone-pink {
  background: linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%);
  color: #9d174d;
  border-color: rgba(236, 72, 153, 0.35);
}
.tag-chip.tone-pink .tag-chip-dot {
  background: #ec4899;
}

.tag-chip.tone-violet {
  background: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%);
  color: #5b21b6;
  border-color: rgba(139, 92, 246, 0.38);
}
.tag-chip.tone-violet .tag-chip-dot {
  background: #8b5cf6;
}

.tag-chip.tone-green {
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  color: #166534;
  border-color: rgba(34, 197, 94, 0.38);
}
.tag-chip.tone-green .tag-chip-dot {
  background: #22c55e;
}

.tag-chip.tone-cyan {
  background: linear-gradient(135deg, #ecfeff 0%, #cffafe 100%);
  color: #0e7490;
  border-color: rgba(6, 182, 212, 0.38);
}
.tag-chip.tone-cyan .tag-chip-dot {
  background: #06b6d4;
}

.tag-chip.tone-slate {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  color: #475569;
  border-color: rgba(148, 163, 184, 0.45);
}
.tag-chip.tone-slate .tag-chip-dot {
  background: #64748b;
}

.sort-val {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: #475569;
}

.order-btns {
  display: inline-flex;
  gap: 6px;
  justify-content: center;
}

.order-btn {
  border: 1px solid #e2e8f0;
  background: #fff;
  color: #475569;
}

.order-btn:hover:not(:disabled) {
  border-color: #bae6fd;
  color: #0369a1;
  background: #f0f9ff;
}

.wfull {
  width: 100%;
}

.hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

/* 弹窗：更清晰的层次与留白 */
:deep(.tag-dialog.el-dialog) {
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(15, 23, 42, 0.18);
}

:deep(.tag-dialog .el-dialog__header) {
  margin: 0;
  padding: 20px 22px 12px;
  border-bottom: 1px solid #e2e8f0;
  background: linear-gradient(180deg, #f8fafc 0%, #fff 100%);
}

:deep(.tag-dialog .el-dialog__body) {
  padding: 0;
}

:deep(.tag-dialog .el-dialog__footer) {
  padding: 0;
  border-top: none;
}

.dlg-head {
  display: flex;
  align-items: center;
  gap: 14px;
}

.dlg-head-badge {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #0d9488 0%, #0f766e 55%, #115e59 100%);
  box-shadow: 0 8px 20px rgba(15, 118, 110, 0.35);
}

.dlg-head-badge.muted {
  background: linear-gradient(135deg, #64748b 0%, #475569 100%);
  box-shadow: 0 8px 20px rgba(71, 85, 105, 0.28);
}

.dlg-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}

.dlg-sub {
  margin-top: 4px;
  font-size: 13px;
  color: #64748b;
}

.dlg-body {
  padding: 20px 22px 8px;
}

.dlg-form :deep(.el-form-item__label) {
  font-weight: 600;
  color: #334155;
}

.dlg-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 22px 20px;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.switch-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 40px;
}

.switch-hint {
  font-size: 13px;
  color: #64748b;
}

.code-readonly :deep(.el-input__wrapper) {
  background: #f1f5f9;
}
</style>
