<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <h2 class="title">{{ isNew ? '新建活动' : '编辑活动' }}</h2>
          <el-button @click="router.push('/activity')">返回</el-button>
        </div>
      </template>
      <el-form v-loading="loading" :model="form" label-width="120px" class="form">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tag" maxlength="32" />
        </el-form-item>
        <el-form-item label="封面 URL">
          <el-input v-model="form.coverImage" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="场地名称">
          <el-input v-model="form.venueName" maxlength="200" />
        </el-form-item>
        <el-form-item label="场地 POI ID">
          <el-input-number v-model="form.venuePoiId" :min="0" controls-position="right" class="w200" />
        </el-form-item>
        <el-form-item label="活动日期">
          <el-date-picker v-model="form.eventDate" type="date" value-format="YYYY-MM-DD" placeholder="选日期" class="w220" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker v-model="form.startAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" class="w280" />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-date-picker v-model="form.endAt" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" class="w280" />
        </el-form-item>
        <el-form-item label="费用说明">
          <el-input v-model="form.feeHint" maxlength="64" />
        </el-form-item>
        <el-form-item label="主办方">
          <el-input v-model="form.organizer" maxlength="128" />
        </el-form-item>
        <el-form-item label="交通提示">
          <el-input v-model="form.trafficTip" maxlength="255" />
        </el-form-item>
        <el-form-item label="详情正文">
          <el-input v-model="form.description" type="textarea" :rows="8" />
        </el-form-item>
        <el-form-item label="上架">
          <el-switch :model-value="form.status === 1" @change="(v: boolean) => (form.status = v ? 1 : 0)" />
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="form.sortWeight" :min="0" controls-position="right" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="saving" @click="save">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as api from '@/api/adminActivity'
import type { Activity } from '@/types/admin'

const route = useRoute()
const router = useRouter()
const isNew = computed(() => route.params.id === 'new')
const loading = ref(false)
const saving = ref(false)
const form = reactive<Activity>({
  title: '',
  tag: '',
  coverImage: '',
  venueName: '',
  venuePoiId: undefined,
  eventDate: undefined,
  startAt: undefined,
  endAt: undefined,
  description: '',
  feeHint: '',
  organizer: '',
  trafficTip: '',
  status: 1,
  sortWeight: 0,
})

async function load() {
  if (isNew.value) {
    Object.assign(form, {
      title: '',
      tag: '',
      coverImage: '',
      venueName: '',
      venuePoiId: undefined,
      eventDate: undefined,
      startAt: undefined,
      endAt: undefined,
      description: '',
      feeHint: '',
      organizer: '',
      trafficTip: '',
      status: 1,
      sortWeight: 0,
    })
    return
  }
  loading.value = true
  try {
    const id = Number(route.params.id)
    const a = await api.activityDetail(id)
    Object.assign(form, a)
  } finally {
    loading.value = false
  }
}

async function save() {
  if (!form.title?.trim()) {
    ElMessage.warning('请填写标题')
    return
  }
  saving.value = true
  try {
    if (isNew.value) {
      const c = await api.activityCreate(form)
      ElMessage.success('已创建')
      await router.push(`/activity/edit/${c.id}`)
    } else {
      await api.activityUpdate(Number(route.params.id), form)
      ElMessage.success('已保存')
    }
  } finally {
    saving.value = false
  }
}

watch(() => route.params.id, load)
onMounted(() => load())
</script>

<style scoped>
.page {
  max-width: 820px;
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
  align-items: center;
}
.title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}
.form {
  max-width: 720px;
}
.w200 {
  width: 200px;
}
.w220 {
  width: 220px;
}
.w280 {
  width: 280px;
}
</style>
