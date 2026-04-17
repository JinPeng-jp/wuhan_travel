<template>
  <div class="poi-edit-page">
    <el-card class="main-card" shadow="hover">
      <template #header>
        <div class="head">
          <div class="head-text">
            <h2 class="title">{{ isNew ? '新建地点' : '编辑地点' }}</h2>
            <p class="subtitle">玩转武汉 · 多标签归类；列表/详情主分类由<strong>排序权重最高</strong>的标签决定。图片 OSS：<code>figure/poi_ID_1/2</code></p>
          </div>
          <el-button @click="back">返回列表</el-button>
        </div>
      </template>

      <el-tabs v-model="activeTab" type="border-card" class="edit-tabs">
        <el-tab-pane label="基本信息" name="basic">
          <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-width="120px" class="edit-form">
            <el-form-item label="标签" prop="tagCodes">
              <el-select
                v-model="form.tagCodes"
                multiple
                filterable
                collapse-tags
                collapse-tags-tooltip
                placeholder="选择至少一个标签"
                class="tag-select"
              >
                <el-option v-for="c in tagOptions" :key="c.code" :label="`${c.name} (${c.code})`" :value="c.code" />
              </el-select>
              <div class="field-hint">
                没有合适标签？请前往
                <el-link type="primary" @click="$router.push('/wuhan/poi-categories')">标签管理</el-link>
                新增。
              </div>
            </el-form-item>
            <el-form-item label="名称" prop="name">
              <el-input v-model="form.name" maxlength="100" show-word-limit />
            </el-form-item>
            <el-form-item label="详细地址" prop="location">
              <el-input v-model="form.location" maxlength="200" />
            </el-form-item>
            <el-form-item label="简短地址">
              <el-input v-model="form.shortAddress" maxlength="50" />
            </el-form-item>
            <el-form-item label="一句话卖点">
              <el-input v-model="form.shortIntro" maxlength="255" />
            </el-form-item>
            <el-form-item label="详细介绍">
              <el-input v-model="form.description" type="textarea" :rows="5" />
            </el-form-item>
            <el-form-item label="纬度">
              <el-input-number v-model="form.latitude" :precision="7" :step="0.0001" controls-position="right" class="coord" />
            </el-form-item>
            <el-form-item label="经度">
              <el-input-number v-model="form.longitude" :precision="7" :step="0.0001" controls-position="right" class="coord" />
            </el-form-item>
            <el-form-item label="价格文案">
              <el-input v-model="form.priceLabel" maxlength="64" placeholder="如 ¥80/人" />
            </el-form-item>
            <el-form-item label="参考价(数值)">
              <el-input-number v-model="form.priceAmount" :min="0" :precision="2" controls-position="right" />
            </el-form-item>
            <el-form-item label="游玩/停留">
              <el-input v-model="form.playTime" maxlength="50" />
            </el-form-item>

            <el-divider content-position="left">图片（2 张）</el-divider>
            <el-form-item label="图片 1">
              <div class="slot-block">
                <div v-if="coverUrlBySlot(1)" class="remote-preview">
                  <span class="preview-label">当前</span>
                  <el-image :src="coverUrlBySlot(1)" fit="cover" class="remote-thumb" :preview-src-list="[coverUrlBySlot(1)]" preview-teleported />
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
                  <div class="el-upload__text">拖拽或点击选择</div>
                </el-upload>
              </div>
            </el-form-item>
            <el-form-item label="图片 2">
              <div class="slot-block">
                <div v-if="coverUrlBySlot(2)" class="remote-preview">
                  <span class="preview-label">当前</span>
                  <el-image :src="coverUrlBySlot(2)" fit="cover" class="remote-thumb" :preview-src-list="[coverUrlBySlot(2)]" preview-teleported />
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
                  <div class="el-upload__text">拖拽或点击选择</div>
                </el-upload>
              </div>
            </el-form-item>

            <el-divider content-position="left">运营</el-divider>
            <el-form-item label="热门">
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
          <p v-if="isNew" class="tab-hint">请先保存地点，再管理评论。</p>
          <CommentManagePanel v-else-if="form.id" :host="{ kind: 'poi', poiId: form.id }" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadFile, UploadInstance } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import * as poiApi from '@/api/adminPoi'
import * as catApi from '@/api/adminPoiCategory'
import type { PoiSpot, PoiCategory } from '@/types/admin'
import CommentManagePanel from '@/components/admin/CommentManagePanel.vue'

type SlotNum = 1 | 2

const route = useRoute()
const router = useRouter()
const idParam = computed(() => route.params.id as string)
const isNew = computed(() => idParam.value === 'new')

const formRef = ref<FormInstance>()
const uploadRef1 = ref<UploadInstance>()
const uploadRef2 = ref<UploadInstance>()
const tagOptions = ref<PoiCategory[]>([])

const saving = ref(false)
const loading = ref(false)
const activeTab = ref('basic')
const pendingBySlot = reactive<{ 1: File | null; 2: File | null }>({ 1: null, 2: null })
const blobBySlot: Record<SlotNum, string | null> = { 1: null, 2: null }

const form = reactive<PoiSpot & { tagCodes: string[] }>({
  name: '',
  location: '',
  shortAddress: '',
  shortIntro: '',
  description: '',
  coverImages: '',
  isHot: 0,
  status: 1,
  sortWeight: 0,
  tagCodes: [],
})

const rules: FormRules = {
  name: [{ required: true, message: '必填', trigger: 'blur' }],
  location: [{ required: true, message: '必填', trigger: 'blur' }],
  tagCodes: [
    {
      type: 'array',
      required: true,
      min: 1,
      message: '请至少选择一个标签',
      trigger: 'change',
    },
  ],
}

function defaultTagsFromQuery(): string[] {
  const t = route.query.tag
  if (typeof t === 'string' && t.trim()) {
    return [t.trim().toUpperCase()]
  }
  return []
}

function coverUrlBySlot(slot: SlotNum) {
  const parts = form.coverImages?.split(',') ?? []
  return (parts[slot - 1] ?? '').trim()
}

function revokeSlotBlob(slot: SlotNum) {
  const u = blobBySlot[slot]
  if (u) URL.revokeObjectURL(u)
  blobBySlot[slot] = null
}

function clearAllUploads() {
  revokeSlotBlob(1)
  revokeSlotBlob(2)
  pendingBySlot[1] = null
  pendingBySlot[2] = null
  uploadRef1.value?.clearFiles()
  uploadRef2.value?.clearFiles()
}

function back() {
  const t = route.query.tag
  if (typeof t === 'string' && t) {
    router.push({ path: '/wuhan/locations', query: { tag: t } })
  } else {
    router.push('/wuhan/locations')
  }
}

async function loadTags() {
  tagOptions.value = await catApi.poiCategoryList()
}

async function loadDetail() {
  if (isNew.value) {
    clearAllUploads()
    Object.assign(form, {
      id: undefined,
      name: '',
      location: '',
      shortAddress: '',
      shortIntro: '',
      description: '',
      coverImages: '',
      latitude: undefined,
      longitude: undefined,
      priceLabel: '',
      priceAmount: undefined,
      playTime: '',
      isHot: 0,
      status: 1,
      sortWeight: 0,
      tagCodes: defaultTagsFromQuery(),
    })
    return
  }
  loading.value = true
  try {
    const id = Number(idParam.value)
    clearAllUploads()
    const p = await poiApi.poiDetail(id)
    const tags = p.tagCodes?.length ? [...p.tagCodes] : []
    Object.assign(form, p, { tagCodes: tags })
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
  if (uploadFile.url?.startsWith('blob:')) URL.revokeObjectURL(uploadFile.url)
  if (uploadFile.url === blobBySlot[slot]) blobBySlot[slot] = null
  pendingBySlot[slot] = null
}

function onExceed() {
  ElMessage.warning('请先移除已选文件')
}

async function submit() {
  await formRef.value?.validate().catch(() => Promise.reject())
  if (isNew.value && (!pendingBySlot[1] || !pendingBySlot[2])) {
    ElMessage.warning('新建请同时上传图片 1 和 2')
    return
  }
  saving.value = true
  try {
    const payload: PoiSpot = {
      ...form,
      tagCodes: [...form.tagCodes],
    }
    delete (payload as { categoryCode?: string }).categoryCode
    if (isNew.value) {
      delete payload.id
      payload.coverImages = ''
      const created = await poiApi.poiCreate(payload)
      if (!created.id) throw new Error('创建失败')
      if (pendingBySlot[1]) {
        const a1 = await poiApi.poiUploadImage(created.id, 1, pendingBySlot[1])
        form.coverImages = a1.coverImages ?? ''
      }
      if (pendingBySlot[2]) {
        const a2 = await poiApi.poiUploadImage(created.id, 2, pendingBySlot[2])
        form.coverImages = a2.coverImages ?? ''
      }
      form.id = created.id
    } else {
      const id = Number(idParam.value)
      await poiApi.poiUpdate(id, payload)
      if (pendingBySlot[1]) {
        const a1 = await poiApi.poiUploadImage(id, 1, pendingBySlot[1])
        form.coverImages = a1.coverImages ?? ''
      }
      if (pendingBySlot[2]) {
        const a2 = await poiApi.poiUploadImage(id, 2, pendingBySlot[2])
        form.coverImages = a2.coverImages ?? ''
      }
    }
    clearAllUploads()
    ElMessage.success('保存成功')
    const t = route.query.tag
    if (typeof t === 'string' && t.trim()) {
      await router.push({ path: '/wuhan/locations', query: { tag: t.trim().toUpperCase() } })
    } else {
      await router.push('/wuhan/locations')
    }
  } finally {
    saving.value = false
  }
}

watch([idParam, () => route.query.tag], () => {
  loadDetail()
})

onMounted(async () => {
  await loadTags()
  loadDetail()
})
</script>

<style scoped>
.poi-edit-page {
  max-width: 900px;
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

.title {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
}

.subtitle {
  margin: 0;
  font-size: 13px;
  color: #909399;
  line-height: 1.55;
}

.tag-select {
  width: 100%;
  max-width: 520px;
}

.field-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.coord {
  width: 220px;
}

.slot-block :deep(.el-upload-dragger) {
  border-radius: 10px;
}

.upload-icon {
  font-size: 36px;
  color: #c0c4cc;
}

.remote-preview {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.remote-thumb {
  width: 200px;
  height: 112px;
  border-radius: 10px;
}

.edit-tabs :deep(.el-tabs__content) {
  padding: 16px 8px;
}

.tab-hint {
  color: #909399;
  font-size: 14px;
}
</style>
