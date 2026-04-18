<template>
  <div class="page">
    <AdminPageHero label="玩转武汉 · 运营配置" title="热门推荐">
      <template #description>
        配置小程序首页「热门推荐」横滑卡片；地点从<strong>玩转武汉</strong>已上架 POI 中选择，顺序越小越靠前，同一地点仅可出现一次。
      </template>
      <template #end>
        <div class="homehot-hero-end">
          <div class="hero-stats" aria-label="统计">
            <div class="stat-card">
              <span class="stat-num">{{ rows.length }}</span>
              <span class="stat-label">槽位总数</span>
            </div>
            <div class="stat-card stat-card--accent">
              <span class="stat-num">{{ enabledCount }}</span>
              <span class="stat-label">已启用</span>
            </div>
          </div>
          <div class="hero-actions">
            <el-button type="primary" size="large" @click="openDlg()">
              <el-icon class="btn-ico"><Plus /></el-icon>
              新增推荐位
            </el-button>
            <el-button size="large" plain :icon="Refresh" @click="reload">刷新列表</el-button>
          </div>
        </div>
      </template>
    </AdminPageHero>

    <el-card class="panel" shadow="hover">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">推荐位列表</h2>
          <p class="panel-sub">预览图与分类来自 POI 资料；角标可自定义文案（如「必游」「文艺」）。</p>
        </div>
        <el-button text type="primary" @click="$router.push('/wuhan/locations')">前往地点管理</el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="rows"
        row-key="id"
        class="data-table"
        empty-text="暂无推荐位，点击上方按钮新增"
        stripe
      >
        <el-table-column label="顺序" prop="slotOrder" width="76" align="center" sortable />
        <el-table-column label="预览" width="100" align="center">
          <template #default="{ row }">
            <div class="thumb-wrap">
              <el-image
                v-if="row.coverImage"
                :src="row.coverImage"
                fit="cover"
                class="thumb"
                lazy
                :preview-src-list="[row.coverImage]"
                preview-teleported
              />
              <div v-else class="thumb thumb--ph">无图</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="112" align="center">
          <template #default="{ row }">
            <span v-if="row.categoryName" class="cat-pill">{{ row.categoryName }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="地点" min-width="200">
          <template #default="{ row }">
            <div class="poi-cell">
              <span class="poi-name">{{ row.poiName || '—' }}</span>
              <span class="poi-id">#{{ row.poiId }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="角标" width="108" align="center">
          <template #default="{ row }">
            <span v-if="row.slotTag" class="badge-pill">{{ row.slotTag }}</span>
            <span v-else class="muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="92" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right" align="center">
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

    <el-dialog
      v-model="dlg.open"
      :title="dlg.editId ? '编辑推荐位' : '新增推荐位'"
      width="560px"
      class="hot-dlg"
      destroy-on-close
      align-center
      @opened="onDlgOpened"
    >
      <el-form label-position="top" class="dlg-form">
        <el-form-item label="选择地点（玩转武汉）" required>
          <el-select
            v-model="dlg.form.poiId"
            filterable
            clearable
            placeholder="搜索名称或按分类浏览"
            class="w-full"
            :loading="poiLoading"
          >
            <el-option v-for="opt in poiOptions" :key="opt.id" :label="opt.label" :value="opt.id" />
          </el-select>
          <p class="field-hint">仅展示<strong>已上架</strong>地点；若当前槽位绑定了下架 POI，仍会在列表顶部保留一条提示项便于替换。</p>
        </el-form-item>
        <el-form-item label="角标文案">
          <el-input v-model="dlg.form.slotTag" maxlength="32" clearable placeholder="如：必游、文艺、热门" />
          <div class="preset-tags">
            <span class="preset-label">常用</span>
            <el-button
              v-for="t in TAG_PRESETS"
              :key="t"
              size="small"
              round
              class="preset-btn"
              @click="dlg.form.slotTag = t"
            >
              {{ t }}
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="dlg.form.slotOrder" :min="0" :max="9999" controls-position="right" class="w-full-num" />
          <p class="field-hint">数值越小，在小程序横滑中越靠前。</p>
        </el-form-item>
        <el-form-item label="启用展示">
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
import { computed, reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import * as api from '@/api/adminHomeHot'
import * as poiApi from '@/api/adminPoi'
import type { HomeHotPoi, PoiSpot } from '@/types/admin'
import AdminPageHero from '@/components/admin/AdminPageHero.vue'

const TAG_PRESETS = ['必游', '娱乐', '文艺', '热门', '经典'] as const

const loading = ref(false)
const poiLoading = ref(false)
const rows = ref<HomeHotPoi[]>([])
const poiOptions = ref<{ id: number; label: string }[]>([])

const enabledCount = computed(() => rows.value.filter((r) => r.status === 1).length)

const dlg = reactive({
  open: false,
  saving: false,
  editId: 0,
  form: { poiId: 0, slotTag: '', slotOrder: 80, status: 1 } as HomeHotPoi,
  /** 打开编辑时暂存行，用于合并下架 POI 选项 */
  seedRow: null as HomeHotPoi | null,
})

async function loadPoiOptions(seed?: HomeHotPoi | null) {
  poiLoading.value = true
  try {
    const acc: { id: number; label: string }[] = []
    let page = 1
    const size = 100
    for (;;) {
      const d = await poiApi.poiPage({ page, size, status: 1 })
      const rec: PoiSpot[] = d.records || []
      for (const r of rec) {
        const id = Number(r.id)
        if (!Number.isFinite(id)) continue
        const cat = (r.categoryName || '地点').trim()
        const name = (r.name || '').trim()
        acc.push({ id, label: `${cat} · ${name}（#${id}）` })
      }
      if (rec.length < size) break
      page += 1
    }
    acc.sort((a, b) => a.label.localeCompare(b.label, 'zh-CN'))

    if (seed?.poiId) {
      const pid = Number(seed.poiId)
      if (Number.isFinite(pid) && !acc.some((o) => o.id === pid)) {
        acc.unshift({
          id: pid,
          label: `${(seed.poiName || '当前绑定地点').trim()}（#${pid}，已下架或不可选）`,
        })
      }
    }
    poiOptions.value = acc
  } finally {
    poiLoading.value = false
  }
}

async function reload() {
  loading.value = true
  try {
    rows.value = await api.homeHotList()
  } finally {
    loading.value = false
  }
}

function openDlg(row?: HomeHotPoi) {
  dlg.seedRow = row ?? null
  if (row?.id) {
    dlg.editId = row.id!
    dlg.form = {
      poiId: Number(row.poiId) || 0,
      slotTag: row.slotTag || '',
      slotOrder: row.slotOrder ?? 80,
      status: row.status ?? 1,
    }
  } else {
    dlg.editId = 0
    const minOrder = rows.value.length ? Math.min(...rows.value.map((r) => r.slotOrder ?? 9999)) : 100
    dlg.form = { poiId: 0, slotTag: '', slotOrder: Math.max(0, minOrder - 10), status: 1 }
  }
  dlg.open = true
}

function onDlgOpened() {
  void loadPoiOptions(dlg.seedRow)
}

async function saveDlg() {
  const pid = Number(dlg.form.poiId)
  if (!Number.isFinite(pid) || pid <= 0) {
    ElMessage.warning('请从玩转武汉地点中选择 POI')
    return
  }
  dlg.saving = true
  try {
    const body = { ...dlg.form, poiId: pid }
    if (dlg.editId) {
      await api.homeHotUpdate(dlg.editId, body)
      ElMessage.success('已保存')
    } else {
      await api.homeHotCreate(body)
      ElMessage.success('已新增')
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
  await ElMessageBox.confirm('删除后小程序首页将不再展示该卡片，确定删除？', '删除推荐位', { type: 'warning' })
  await api.homeHotDelete(row.id!)
  ElMessage.success('已删除')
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
  max-width: 1100px;
  margin: 0 auto;
  padding: 8px 12px 40px;
}

.homehot-hero-end {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
}

@media (min-width: 960px) {
  .homehot-hero-end {
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
  }
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

.btn-ico {
  margin-right: 6px;
  vertical-align: middle;
}

.hero-stats {
  display: flex;
  gap: 14px;
  align-items: center;
}
.stat-card {
  min-width: 120px;
  padding: 18px 22px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-card--accent {
  background: rgba(251, 191, 36, 0.18);
  border-color: rgba(253, 224, 71, 0.45);
}
.stat-num {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}
.stat-label {
  font-size: 12px;
  opacity: 0.85;
}

.panel {
  border-radius: 16px;
  border: none;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 8px;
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
  line-height: 1.5;
}

.data-table {
  --el-table-border-color: #e8ecf4;
  border-radius: 12px;
  overflow: hidden;
}
.thumb-wrap {
  display: flex;
  justify-content: center;
}
.thumb {
  width: 72px;
  height: 48px;
  border-radius: 10px;
  object-fit: cover;
}
.thumb--ph {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 12px;
}
.cat-pill {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  background: linear-gradient(135deg, #eef2ff, #e0e7ff);
  color: #3730a3;
  font-weight: 500;
}
.poi-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: flex-start;
}
.poi-name {
  font-weight: 600;
  color: #0f172a;
}
.poi-id {
  font-size: 12px;
  color: #94a3b8;
}
.badge-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #f43f5e, #e11d48);
}
.muted {
  color: #cbd5e1;
  font-size: 13px;
}

.dlg-form {
  padding-top: 4px;
}
.w-full {
  width: 100%;
}
.w-full-num {
  width: 100%;
}
.field-hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;
}
.preset-tags {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.preset-label {
  font-size: 12px;
  color: #64748b;
  margin-right: 4px;
}
.preset-btn {
  border-color: #e2e8f0;
}
</style>

<style>
.hot-dlg .el-dialog__header {
  padding-bottom: 8px;
}
.hot-dlg .el-dialog__body {
  padding-top: 8px;
}
</style>
