<template>
  <div class="scenic-edit-page">
    <el-card class="main-card" shadow="hover">
      <template #header>
        <div class="head">
          <div class="head-text">
            <h2 class="title">{{ isNew ? '新建景点' : '编辑景点' }}</h2>
            <p class="subtitle">
              每个景点两张图，OSS 自动命名为
              <code>figure/scenic_景点ID_1.后缀</code> 与
              <code>figure/scenic_景点ID_2.后缀</code>
              ；数据库字段 <code>cover_images</code> 为两张图 URL 英文逗号拼接，列表页取第一张。
            </p>
          </div>
          <el-button @click="back">返回列表</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab" class="edit-tabs" type="border-card">
        <el-tab-pane label="基本信息" name="basic">
      <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-width="120px" class="edit-form">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" maxlength="100" show-word-limit placeholder="如 黄鹤楼" />
        </el-form-item>
        <el-form-item label="详细地址" prop="location">
          <el-input v-model="form.location" maxlength="200" placeholder="具体到门牌号" />
        </el-form-item>
        <el-form-item label="简短地址">
          <el-input v-model="form.shortAddress" maxlength="50" placeholder="写到区/片即可" />
        </el-form-item>
        <el-form-item label="游玩时长">
          <el-input v-model="form.playTime" maxlength="50" placeholder="如 2–3 小时" />
        </el-form-item>
        <el-form-item label="简短介绍">
          <el-input v-model="form.shortIntro" maxlength="50" placeholder="约十字内，文雅简介" />
        </el-form-item>
        <el-form-item label="详细介绍">
          <el-input v-model="form.description" type="textarea" :rows="5" placeholder="景点特色与游览说明" />
        </el-form-item>

        <el-divider content-position="left">景点图片（共 2 张）</el-divider>

        <el-form-item label="图片 1" required>
          <div class="slot-block">
            <p class="slot-hint">列表封面、首页/列表首张展示</p>
            <div v-if="coverUrlBySlot(1)" class="remote-preview">
              <span class="preview-label">当前线上</span>
              <el-image
                :src="coverUrlBySlot(1)"
                fit="cover"
                class="remote-thumb"
                :preview-src-list="[coverUrlBySlot(1)]"
                preview-teleported
              />
            </div>
            <el-upload
              ref="uploadRef1"
              drag
              list-type="picture"
              :show-file-list="true"
              :auto-upload="false"
              :limit="1"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              :on-change="(f: UploadFile) => onSlotFileChange(1, f)"
              :on-remove="(f: UploadFile) => onSlotRemove(1, f)"
              :on-exceed="onExceed"
            >
              <el-icon class="upload-icon"><UploadFilled /></el-icon>
              <div class="el-upload__text">拖拽或点击选择（{{ isNew ? '新建必填' : '可选更新' }}）</div>
            </el-upload>
          </div>
        </el-form-item>

        <el-form-item label="图片 2" required>
          <div class="slot-block">
            <p class="slot-hint">详情等第二张展示</p>
            <div v-if="coverUrlBySlot(2)" class="remote-preview">
              <span class="preview-label">当前线上</span>
              <el-image
                :src="coverUrlBySlot(2)"
                fit="cover"
                class="remote-thumb"
                :preview-src-list="[coverUrlBySlot(2)]"
                preview-teleported
              />
            </div>
            <el-upload
              ref="uploadRef2"
              drag
              list-type="picture"
              :show-file-list="true"
              :auto-upload="false"
              :limit="1"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              :on-change="(f: UploadFile) => onSlotFileChange(2, f)"
              :on-remove="(f: UploadFile) => onSlotRemove(2, f)"
              :on-exceed="onExceed"
            >
              <el-icon class="upload-icon"><UploadFilled /></el-icon>
              <div class="el-upload__text">拖拽或点击选择（{{ isNew ? '新建必填' : '可选更新' }}）</div>
            </el-upload>
          </div>
        </el-form-item>

        <el-divider content-position="left">运营设置</el-divider>

        <el-form-item label="是否热门">
          <el-switch :model-value="form.isHot === 1" @change="(v: boolean) => (form.isHot = v ? 1 : 0)" />
        </el-form-item>
        <el-form-item label="上架">
          <el-switch :model-value="form.status === 1" @change="(v: boolean) => (form.status = v ? 1 : 0)" />
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="form.sortWeight" :min="0" :max="999999" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" :loading="saving" @click="submit">保存</el-button>
        </el-form-item>
      </el-form>
        </el-tab-pane>
        <el-tab-pane label="用户评论" name="comments" :disabled="isNew">
          <p v-if="isNew" class="tab-hint">请先保存景点基本信息，再管理评论。</p>
          <CommentManagePanel
            v-else-if="form.id"
            :host="{ kind: 'scenic', scenicId: form.id }"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadFile, UploadInstance } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import * as scenicApi from '@/api/adminScenic'
import type { ScenicSpot } from '@/types/admin'
import CommentManagePanel from '@/components/admin/CommentManagePanel.vue'

type SlotNum = 1 | 2

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const uploadRef1 = ref<UploadInstance>()
const uploadRef2 = ref<UploadInstance>()
const saving = ref(false)
const loading = ref(false)
const activeTab = ref('basic')

const pendingBySlot = reactive<{ 1: File | null; 2: File | null }>({ 1: null, 2: null })
const blobBySlot: Record<SlotNum, string | null> = { 1: null, 2: null }

const idParam = computed(() => route.params.id as string)
const isNew = computed(() => idParam.value === 'new')

const form = reactive<ScenicSpot>({
  name: '',
  location: '',
  shortAddress: '',
  playTime: '',
  shortIntro: '',
  description: '',
  coverImages: '',
  isHot: 0,
  status: 1,
  sortWeight: 0,
})

const rules: FormRules = {
  name: [{ required: true, message: '必填', trigger: 'blur' }],
  location: [{ required: true, message: '必填', trigger: 'blur' }],
}

function coverUrlBySlot(slot: SlotNum) {
  const parts = form.coverImages?.split(',') ?? []
  const u = (parts[slot - 1] ?? '').trim()
  return u || ''
}

function revokeSlotBlob(slot: SlotNum) {
  const u = blobBySlot[slot]
  if (u) {
    URL.revokeObjectURL(u)
    blobBySlot[slot] = null
  }
}

function clearAllUploads() {
  revokeSlotBlob(1)
  revokeSlotBlob(2)
  pendingBySlot[1] = null
  pendingBySlot[2] = null
  uploadRef1.value?.clearFiles()
  uploadRef2.value?.clearFiles()
}

function resetNewForm() {
  clearAllUploads()
  Object.assign(form, {
    id: undefined,
    name: '',
    location: '',
    shortAddress: '',
    playTime: '',
    shortIntro: '',
    description: '',
    coverImages: '',
    isHot: 0,
    status: 1,
    sortWeight: 0,
  })
}

function back() {
  router.push('/wuhan/scenic')
}

async function loadDetail() {
  if (isNew.value) {
    resetNewForm()
    return
  }
  loading.value = true
  try {
    const id = Number(idParam.value)
    clearAllUploads()
    const s = await scenicApi.scenicDetail(id)
    Object.assign(form, {
      name: s.name,
      location: s.location,
      shortAddress: s.shortAddress ?? '',
      playTime: s.playTime ?? '',
      shortIntro: s.shortIntro ?? '',
      description: s.description ?? '',
      coverImages: s.coverImages ?? '',
      isHot: s.isHot ?? 0,
      status: s.status ?? 1,
      sortWeight: s.sortWeight ?? 0,
    })
    form.id = id
  } finally {
    loading.value = false
  }
}

function onSlotFileChange(slot: SlotNum, uploadFile: UploadFile) {
  pendingBySlot[slot] = uploadFile.raw ?? null
  if (uploadFile.raw) {
    revokeSlotBlob(slot)
    blobBySlot[slot] = URL.createObjectURL(uploadFile.raw)
    uploadFile.url = blobBySlot[slot]
  }
}

function onSlotRemove(slot: SlotNum, uploadFile: UploadFile) {
  if (uploadFile.url?.startsWith('blob:')) {
    URL.revokeObjectURL(uploadFile.url)
  }
  if (uploadFile.url === blobBySlot[slot]) {
    blobBySlot[slot] = null
  }
  pendingBySlot[slot] = null
}

function onExceed() {
  ElMessage.warning('请先移除已选文件再重新选择')
}

async function submit() {
  await formRef.value?.validate().catch(() => Promise.reject())
  if (isNew.value && (!pendingBySlot[1] || !pendingBySlot[2])) {
    ElMessage.warning('新建景点请同时上传图片 1 和图片 2')
    return
  }
  saving.value = true
  try {
    const payload: ScenicSpot = { ...form }
    if (isNew.value) {
      delete payload.id
      payload.coverImages = ''
      const created = await scenicApi.scenicCreate(payload)
      if (!created.id) {
        throw new Error('创建失败')
      }
      if (pendingBySlot[1]) {
        const a1 = await scenicApi.scenicUploadImage(created.id, 1, pendingBySlot[1])
        form.coverImages = a1.coverImages ?? ''
      }
      if (pendingBySlot[2]) {
        const a2 = await scenicApi.scenicUploadImage(created.id, 2, pendingBySlot[2])
        form.coverImages = a2.coverImages ?? ''
      }
      form.id = created.id
    } else {
      const id = Number(idParam.value)
      await scenicApi.scenicUpdate(id, payload)
      if (pendingBySlot[1]) {
        const a1 = await scenicApi.scenicUploadImage(id, 1, pendingBySlot[1])
        form.coverImages = a1.coverImages ?? ''
      }
      if (pendingBySlot[2]) {
        const a2 = await scenicApi.scenicUploadImage(id, 2, pendingBySlot[2])
        form.coverImages = a2.coverImages ?? ''
      }
    }
    clearAllUploads()
    ElMessage.success('保存成功')
    await router.push('/wuhan/scenic')
  } finally {
    saving.value = false
  }
}

watch(idParam, () => {
  loadDetail()
})

onMounted(() => loadDetail())
</script>

<style scoped>
.scenic-edit-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 8px 4px 32px;
}

.main-card {
  border-radius: 12px;
  border: none;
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
}

.subtitle {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #909399;
}

.subtitle code {
  font-size: 12px;
  padding: 1px 6px;
  border-radius: 4px;
  background: #f4f4f5;
  color: #606266;
}

.edit-form {
  padding-top: 4px;
}

.slot-block {
  width: 100%;
}

.slot-hint {
  margin: 0 0 10px;
  font-size: 12px;
  color: #909399;
}

.slot-block :deep(.el-upload-dragger) {
  border-radius: 10px;
}

.slot-block :deep(.el-upload-list--picture) {
  margin-top: 12px;
}

.upload-icon {
  font-size: 40px;
  color: #c0c4cc;
  margin-bottom: 6px;
}

.remote-preview {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.preview-label {
  font-size: 13px;
  color: #909399;
  padding-top: 4px;
  flex-shrink: 0;
}

.remote-thumb {
  width: 200px;
  height: 112px;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  overflow: hidden;
}

.edit-tabs {
  margin-top: 4px;
}

.edit-tabs :deep(.el-tabs__content) {
  padding: 16px 8px 8px;
}

.tab-hint {
  margin: 12px 0;
  font-size: 14px;
  color: #909399;
}
</style>
