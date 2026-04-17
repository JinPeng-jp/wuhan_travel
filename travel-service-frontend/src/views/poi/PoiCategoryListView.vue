<template>
  <div class="page">
    <section class="hero">
      <div class="hero-text">
        <p class="hero-kicker">玩转武汉</p>
        <h1 class="hero-title">标签管理</h1>
        <p class="hero-desc">
          标签即小程序首页各分类入口的 <code>categoryCode</code>；地点可绑定多个标签。新增标签后，记得在
          <el-link type="primary" @click="$router.push('/wuhan/locations')">地点管理</el-link>
          中为点位勾选。
        </p>
      </div>
      <el-button type="primary" size="large" class="hero-btn" @click="openCreate">
        <el-icon><Plus /></el-icon>
        新增标签
      </el-button>
    </section>

    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <h2 class="title">全部标签</h2>
          <p class="sub">展示名、排序、图标与地图针图、启用状态；Code 创建后不可改</p>
        </div>
      </template>
      <el-table v-loading="loading" :data="rows" border stripe class="data-table" empty-text="暂无标签">
        <el-table-column label="序号" type="index" width="64" align="center" />
        <el-table-column prop="code" label="Code" width="120" show-overflow-tooltip />
        <el-table-column prop="name" label="名称" width="140" show-overflow-tooltip />
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="88" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small" round>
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

    <el-dialog v-model="createDlg" title="新增标签" width="520px" destroy-on-close @closed="resetCreate">
      <el-form ref="createFormRef" :model="create" :rules="createRules" label-width="100px">
        <el-form-item label="Code" prop="code">
          <el-input v-model="create.code" maxlength="32" show-word-limit placeholder="如 FOOD、MY_TAG" />
          <p class="hint">大写字母开头，仅含大写字母、数字、下划线；与小程序跳转参数一致。</p>
        </el-form-item>
        <el-form-item label="展示名" prop="name">
          <el-input v-model="create.name" maxlength="64" show-word-limit placeholder="小程序与后台列表显示" />
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="create.sortOrder" :min="0" :max="999999" controls-position="right" class="wfull" />
        </el-form-item>
        <el-form-item label="图标 URL">
          <el-input v-model="create.iconUrl" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
        <el-form-item label="地图图标">
          <el-input v-model="create.mapIconUrl" type="textarea" :rows="2" placeholder="可选" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="create.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDlg = false">取消</el-button>
        <el-button type="primary" :loading="createSaving" @click="submitCreate">创建</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dlg" title="编辑标签" width="520px" destroy-on-close>
      <el-form v-if="edit" label-width="110px">
        <el-form-item label="Code">
          <el-input :model-value="edit.code" disabled />
        </el-form-item>
        <el-form-item label="展示名">
          <el-input v-model="edit.name" maxlength="64" show-word-limit />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="edit.sortOrder" :min="0" controls-position="right" class="wfull" />
        </el-form-item>
        <el-form-item label="图标 URL">
          <el-input v-model="edit.iconUrl" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="地图图标 URL">
          <el-input v-model="edit.mapIconUrl" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="edit.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlg = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as api from '@/api/adminPoiCategory'
import type { PoiCategory } from '@/types/admin'

const loading = ref(false)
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
.page {
  max-width: 960px;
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
  padding: 22px 24px;
  border-radius: 16px;
  background: linear-gradient(125deg, #312e81 0%, #1e3a8a 42%, #0f766e 100%);
  color: #f8fafc;
  box-shadow: 0 14px 36px rgba(30, 58, 138, 0.22);
}

.hero-text {
  flex: 1;
  min-width: 220px;
}

.hero-kicker {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  opacity: 0.88;
}

.hero-title {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 700;
}

.hero-desc {
  margin: 0;
  max-width: 640px;
  font-size: 14px;
  line-height: 1.65;
  opacity: 0.92;
}

.hero-desc code {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 6px;
  background: rgba(15, 23, 42, 0.35);
}

.hero-btn {
  border-radius: 12px;
  padding: 12px 20px;
  font-weight: 600;
}

.card {
  border-radius: 14px;
  border: none;
}

.head {
  text-align: left;
}

.title {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 600;
}

.sub {
  margin: 0;
  font-size: 13px;
  color: #909399;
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

.data-table :deep(.el-table__header th) {
  background: #f8fafc !important;
  font-weight: 600;
}
</style>
