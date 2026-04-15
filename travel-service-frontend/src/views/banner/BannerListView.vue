<template>
  <el-card shadow="never">
    <template #header>
      <div class="head">
        <span>Banner 管理</span>
        <el-button type="primary" @click="openEdit()">新建</el-button>
      </div>
    </template>
    <el-table v-loading="loading" :data="rows" border stripe>
      <el-table-column prop="id" label="ID" width="72" />
      <el-table-column label="图片" min-width="200">
        <template #default="{ row }">
          <el-link :href="row.imageUrl" target="_blank" type="primary">链接</el-link>
        </template>
      </el-table-column>
      <el-table-column prop="linkType" label="类型" width="80" />
      <el-table-column prop="linkId" label="景点ID" width="100" />
      <el-table-column label="创建时间" width="220">
        <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dlg" :title="form.id ? '编辑 Banner' : '新建 Banner'" width="520px" @closed="resetForm">
      <el-form label-width="100px">
        <el-form-item label="图片 URL" required>
          <el-input v-model="form.imageUrl" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="linkType">
          <el-input-number v-model="form.linkType" :min="1" :max="9" />
        </el-form-item>
        <el-form-item label="linkId">
          <el-input-number v-model="form.linkId" :min="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlg = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import * as api from '@/api/adminBanner'
import type { Banner } from '@/api/types'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const saving = ref(false)
const rows = ref<Banner[]>([])
const dlg = ref(false)
const form = reactive<Banner>({ imageUrl: '', linkType: 1, linkId: 1 })

async function load() {
  loading.value = true
  try {
    rows.value = await api.bannerList()
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, { id: undefined, imageUrl: '', linkType: 1, linkId: 1 })
}

function openEdit(row?: Banner) {
  resetForm()
  if (row) {
    Object.assign(form, row)
  }
  dlg.value = true
}

async function save() {
  saving.value = true
  try {
    if (form.id) await api.bannerUpdate(form.id, { ...form })
    else await api.bannerCreate({ ...form })
    dlg.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function onDelete(row: Banner) {
  await ElMessageBox.confirm('确定删除该 Banner？', '提示', { type: 'warning' })
  await api.bannerDelete(row.id!)
  await load()
}

onMounted(() => load())
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
