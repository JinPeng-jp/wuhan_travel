<template>
  <div class="banner-page">
    <el-card class="banner-card" shadow="hover">
      <template #header>
        <div class="head">
          <div class="head-text">
            <h2 class="title">首页轮播图</h2>
            <p class="subtitle">
              用户点击轮播会进入所选景点详情。图片上传到 OSS 后为
              <code>figure/banner_编号.jpg（或 .png / .webp）</code>
              ，后缀与上传文件一致。
            </p>
          </div>
          <el-button type="primary" @click="openEdit()">
            <el-icon class="btn-icon"><Plus /></el-icon>
            新建
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="rows"
        class="data-table"
        stripe
        empty-text="暂无轮播，点击右上角新建"
      >
        <el-table-column prop="id" label="ID" width="72" align="center" />
        <el-table-column label="预览" width="200" align="center">
          <template #default="{ row }">
            <div v-if="row.imageUrl" class="thumb-wrap">
              <el-image
                class="thumb"
                :src="row.imageUrl"
                fit="cover"
                :preview-src-list="[row.imageUrl]"
                preview-teleported
                hide-on-click-modal
              />
            </div>
            <el-tag v-else type="info" effect="plain" size="small">待上传</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="跳转景点" min-width="200" align="center">
          <template #default="{ row }">
            <span class="scenic-name">{{ scenicLabel(row.linkId) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="220" align="center">
          <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="168" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button type="danger" link :icon="Delete" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dlg"
      :title="form.id ? '编辑轮播' : '新建轮播'"
      width="560px"
      class="banner-dialog"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form label-width="100px" label-position="right">
        <el-form-item label="跳转景点" required>
          <el-select
            v-model="form.linkId"
            placeholder="选择点击轮播后打开的景点"
            filterable
            clearable
            style="width: 100%"
          >
            <el-option v-for="o in scenicOptions" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="轮播图片" :required="!form.id">
          <div class="upload-block">
            <el-upload
              ref="uploadRef"
              drag
              list-type="picture"
              :show-file-list="true"
              :auto-upload="false"
              :limit="1"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              :on-change="onFileChange"
              :on-remove="onRemove"
              :on-exceed="onExceed"
            >
              <el-icon class="upload-icon"><UploadFilled /></el-icon>
              <div class="el-upload__text">将图片拖到此处，或<em>点击选择</em></div>
              <template #tip>
                <p class="upload-tip">支持 JPG / PNG / WEBP，新建时必须上传；编辑时可选新图覆盖 OSS 上同编号文件（换格式时会删掉同编号其它后缀的旧文件）。</p>
              </template>
            </el-upload>
            <div v-if="form.id && form.imageUrl" class="current-preview">
              <span class="preview-label">当前线上图</span>
              <el-image :src="form.imageUrl" fit="cover" class="preview-img" />
            </div>
          </div>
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
import { reactive, ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { UploadFile, UploadInstance } from 'element-plus'
import { Plus, Edit, Delete, UploadFilled } from '@element-plus/icons-vue'
import * as api from '@/api/adminBanner'
import * as scenicApi from '@/api/adminScenic'
import type { Banner } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'

const loading = ref(false)
const saving = ref(false)
const rows = ref<Banner[]>([])
const dlg = ref(false)
const uploadRef = ref<UploadInstance>()
const pendingFile = ref<File | null>(null)
/** 本地上传预览用的 blob URL，需在移除/重置时 revoke */
let localPreviewObjectUrl: string | null = null
const scenicOptions = ref<{ label: string; value: number }[]>([])

const form = reactive<Banner>({ linkType: 1, linkId: undefined, imageUrl: '' })

async function loadScenics() {
  try {
    const page = await scenicApi.scenicPage({ page: 1, size: 500, status: 1 })
    scenicOptions.value = (page.records || []).map((s) => ({
      label: s.name,
      value: s.id!,
    }))
  } catch {
    scenicOptions.value = []
  }
}

function scenicLabel(linkId?: number | null) {
  if (linkId == null) return '—'
  const hit = scenicOptions.value.find((o) => o.value === linkId)
  return hit ? hit.label : `景点 #${linkId}`
}

async function load() {
  loading.value = true
  try {
    rows.value = await api.bannerList()
  } finally {
    loading.value = false
  }
}

function revokeLocalPreview() {
  if (localPreviewObjectUrl) {
    URL.revokeObjectURL(localPreviewObjectUrl)
    localPreviewObjectUrl = null
  }
}

function resetForm() {
  revokeLocalPreview()
  pendingFile.value = null
  uploadRef.value?.clearFiles()
  Object.assign(form, { id: undefined, imageUrl: '', linkType: 1, linkId: undefined })
}

function openEdit(row?: Banner) {
  resetForm()
  if (row) {
    Object.assign(form, {
      id: row.id,
      imageUrl: row.imageUrl || '',
      linkType: row.linkType ?? 1,
      linkId: row.linkId ?? undefined,
    })
  }
  dlg.value = true
}

function onFileChange(uploadFile: UploadFile) {
  pendingFile.value = uploadFile.raw ?? null
  if (uploadFile.raw) {
    revokeLocalPreview()
    localPreviewObjectUrl = URL.createObjectURL(uploadFile.raw)
    uploadFile.url = localPreviewObjectUrl
  }
}

function onRemove(uploadFile: UploadFile) {
  if (uploadFile.url?.startsWith('blob:')) {
    URL.revokeObjectURL(uploadFile.url)
  }
  if (uploadFile.url === localPreviewObjectUrl) {
    localPreviewObjectUrl = null
  }
  pendingFile.value = null
}

function onExceed() {
  ElMessage.warning('每次仅保留一张，请先移除已选文件再重新选择')
}

async function save() {
  if (form.linkId == null) {
    ElMessage.warning('请选择跳转景点')
    return
  }
  if (!form.id && !pendingFile.value) {
    ElMessage.warning('新建时请上传一张轮播图')
    return
  }
  saving.value = true
  try {
    if (form.id) {
      await api.bannerUpdate(form.id, {
        id: form.id,
        imageUrl: form.imageUrl || '',
        linkType: 1,
        linkId: form.linkId,
      })
      if (pendingFile.value) {
        const after = await api.bannerUploadImage(form.id, pendingFile.value)
        if (after.imageUrl) form.imageUrl = after.imageUrl
      }
    } else {
      const created = await api.bannerCreate({ linkType: 1, linkId: form.linkId })
      if (pendingFile.value && created.id != null) {
        const after = await api.bannerUploadImage(created.id, pendingFile.value)
        form.id = created.id
        if (after.imageUrl) form.imageUrl = after.imageUrl
      }
    }
    revokeLocalPreview()
    pendingFile.value = null
    uploadRef.value?.clearFiles()
    dlg.value = false
    ElMessage.success('保存成功')
    await load()
  } finally {
    saving.value = false
  }
}

async function onDelete(row: Banner) {
  await ElMessageBox.confirm('确定删除该轮播图？', '提示', { type: 'warning' })
  await api.bannerDelete(row.id!)
  ElMessage.success('已删除')
  await load()
}

onMounted(async () => {
  await loadScenics()
  await load()
})
</script>

<style scoped>
.banner-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 4px 24px;
}

.banner-card {
  border-radius: 12px;
  border: none;
  overflow: hidden;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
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
  letter-spacing: 0.02em;
}

.subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #909399;
}

.subtitle code {
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 4px;
  background: #f4f4f5;
  color: #606266;
}

.btn-icon {
  margin-right: 4px;
  vertical-align: middle;
}

.data-table {
  --el-table-border-color: transparent;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.thumb-wrap {
  display: flex;
  justify-content: center;
}

.thumb {
  width: 120px;
  height: 68px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.scenic-name {
  color: #303133;
  font-weight: 500;
}

.upload-block {
  width: 100%;
}

.upload-block :deep(.el-upload-dragger) {
  border-radius: 10px;
}

.upload-block :deep(.el-upload-list--picture) {
  margin-top: 12px;
}

.upload-block :deep(.el-upload-list--picture .el-upload-list__item) {
  border-radius: 8px;
  overflow: hidden;
}

.upload-icon {
  font-size: 42px;
  color: #c0c4cc;
  margin-bottom: 8px;
}

.upload-tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.current-preview {
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.preview-label {
  font-size: 13px;
  color: #909399;
  flex-shrink: 0;
}

.preview-img {
  width: 160px;
  height: 90px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}
</style>
