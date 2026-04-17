<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <h2 class="title">POI 品类设置</h2>
          <p class="sub">展示名、排序、图标 URL、地图图标、启用状态</p>
        </div>
      </template>
      <el-table v-loading="loading" :data="rows" border stripe>
        <el-table-column prop="code" label="Code" width="120" />
        <el-table-column prop="name" label="名称" width="140" />
        <el-table-column prop="sortOrder" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dlg" title="编辑品类" width="520px" destroy-on-close>
      <el-form v-if="edit" label-width="110px">
        <el-form-item label="Code">
          <el-input :model-value="edit.code" disabled />
        </el-form-item>
        <el-form-item label="展示名">
          <el-input v-model="edit.name" maxlength="64" />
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
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as api from '@/api/adminPoiCategory'
import type { PoiCategory } from '@/types/admin'

const loading = ref(false)
const rows = ref<PoiCategory[]>([])
const dlg = ref(false)
const edit = ref<PoiCategory | null>(null)
const saving = ref(false)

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

onMounted(() => load())
</script>

<style scoped>
.page {
  max-width: 900px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}
.card {
  border-radius: 12px;
  border: none;
}
.head {
  text-align: left;
}
.title {
  margin: 0 0 6px;
  font-size: 20px;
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
</style>
