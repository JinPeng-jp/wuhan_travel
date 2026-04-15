<template>
  <el-card shadow="never">
    <template #header>
      <div class="head">
        <span>{{ isNew ? '新建景点' : '编辑景点' }}</span>
        <el-button @click="back">返回列表</el-button>
      </div>
    </template>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" style="max-width: 720px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" maxlength="100" show-word-limit />
      </el-form-item>
      <el-form-item label="详细地址" prop="location">
        <el-input v-model="form.location" maxlength="200" />
      </el-form-item>
      <el-form-item label="简短地址">
        <el-input v-model="form.shortAddress" maxlength="50" />
      </el-form-item>
      <el-form-item label="游玩时长">
        <el-input v-model="form.playTime" maxlength="50" placeholder="如 2-3小时" />
      </el-form-item>
      <el-form-item label="简短介绍">
        <el-input v-model="form.shortIntro" maxlength="50" />
      </el-form-item>
      <el-form-item label="详细介绍">
        <el-input v-model="form.description" type="textarea" :rows="5" />
      </el-form-item>
      <el-form-item label="封面图 URL">
        <el-input
          v-model="form.coverImages"
          type="textarea"
          :rows="3"
          placeholder="多个 URL 用英文逗号分隔，与小程序端格式一致"
        />
      </el-form-item>
      <el-form-item label="是否热门">
        <el-switch :model-value="form.isHot === 1" @change="(v: boolean) => (form.isHot = v ? 1 : 0)" />
      </el-form-item>
      <el-form-item label="上架">
        <el-switch :model-value="form.status === 1" @change="(v: boolean) => (form.status = v ? 1 : 0)" />
      </el-form-item>
      <el-form-item label="排序权重">
        <el-input-number v-model="form.sortWeight" :min="0" :max="999999" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import * as scenicApi from '@/api/adminScenic'
import type { ScenicSpot } from '@/api/types'

const route = useRoute()
const router = useRouter()
const formRef = ref<FormInstance>()
const saving = ref(false)
const loading = ref(false)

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

function back() {
  router.push('/scenic')
}

async function loadDetail() {
  if (isNew.value) return
  loading.value = true
  try {
    const id = Number(idParam.value)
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

async function submit() {
  await formRef.value?.validate().catch(() => Promise.reject())
  saving.value = true
  try {
    const payload: ScenicSpot = { ...form }
    if (isNew.value) {
      delete payload.id
      await scenicApi.scenicCreate(payload)
    } else {
      await scenicApi.scenicUpdate(Number(idParam.value), payload)
    }
    await router.push('/scenic')
  } finally {
    saving.value = false
  }
}

onMounted(() => loadDetail())
</script>

<style scoped>
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
