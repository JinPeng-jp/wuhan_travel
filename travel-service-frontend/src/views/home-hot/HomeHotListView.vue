<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <div>
            <h2 class="title">首页热门 POI</h2>
            <p class="sub">槽位顺序越小越靠前；同一 POI 仅能出现一次</p>
          </div>
          <div class="btns">
            <el-button @click="reload">刷新</el-button>
            <el-button type="primary" @click="openDlg()">新增槽位</el-button>
          </div>
        </div>
      </template>
      <el-table v-loading="loading" :data="rows" border stripe row-key="id">
        <el-table-column prop="slotOrder" label="顺序" width="70" align="center" />
        <el-table-column prop="poiId" label="POI ID" width="90" align="center" />
        <el-table-column prop="poiName" label="名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="slotTag" label="角标" width="100" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" round>{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right" align="center">
          <template #default="{ row, $index }">
            <el-button link type="primary" :disabled="$index === 0" @click="move(row, -1)">上移</el-button>
            <el-button link type="primary" :disabled="$index === rows.length - 1" @click="move(row, 1)">下移</el-button>
            <el-button link type="primary" @click="openDlg(row)">编辑</el-button>
            <el-button link type="warning" @click="toggle(row)">{{ row.status === 1 ? '停用' : '启用' }}</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dlg.open" :title="dlg.editId ? '编辑槽位' : '新增槽位'" width="480px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="POI ID" required>
          <el-input-number v-model="dlg.form.poiId" :min="1" controls-position="right" class="wfull" />
        </el-form-item>
        <el-form-item label="角标">
          <el-input v-model="dlg.form.slotTag" maxlength="32" placeholder="如 必游" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="dlg.form.slotOrder" :min="0" controls-position="right" class="wfull" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="dlg.form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dlg.open = false">取消</el-button>
        <el-button type="primary" :loading="dlg.saving" @click="saveDlg">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import * as api from '@/api/adminHomeHot'
import type { HomeHotPoi } from '@/types/admin'

const loading = ref(false)
const rows = ref<HomeHotPoi[]>([])

const dlg = reactive({
  open: false,
  saving: false,
  editId: 0,
  form: { poiId: 0, slotTag: '', slotOrder: 0, status: 1 } as HomeHotPoi,
})

async function reload() {
  loading.value = true
  try {
    rows.value = await api.homeHotList()
  } finally {
    loading.value = false
  }
}

function openDlg(row?: HomeHotPoi) {
  if (row?.id) {
    dlg.editId = row.id
    dlg.form = { ...row }
  } else {
    dlg.editId = 0
    dlg.form = { poiId: 0, slotTag: '', slotOrder: 0, status: 1 }
  }
  dlg.open = true
}

async function saveDlg() {
  dlg.saving = true
  try {
    if (dlg.editId) {
      await api.homeHotUpdate(dlg.editId, dlg.form)
    } else {
      await api.homeHotCreate(dlg.form)
    }
    dlg.open = false
    await reload()
  } finally {
    dlg.saving = false
  }
}

async function toggle(row: HomeHotPoi) {
  const next = row.status === 1 ? 0 : 1
  await api.homeHotPatchStatus(row.id!, next)
  await reload()
}

async function remove(row: HomeHotPoi) {
  await ElMessageBox.confirm('删除该槽位？', '提示', { type: 'warning' })
  await api.homeHotDelete(row.id!)
  await reload()
}

async function move(row: HomeHotPoi, delta: number) {
  const idx = rows.value.findIndex((r) => r.id === row.id)
  const j = idx + delta
  if (idx < 0 || j < 0 || j >= rows.value.length) return
  const list = [...rows.value]
  const t = list[idx]
  list[idx] = list[j]
  list[j] = t
  const orderedIds = list.map((r) => r.id!)
  await api.homeHotReorder(orderedIds)
  await reload()
}

onMounted(() => reload())
</script>

<style scoped>
.page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}
.card {
  border-radius: 12px;
  border: none;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.btns {
  display: flex;
  gap: 8px;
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
