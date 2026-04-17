<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <h2 class="title">地图默认配置</h2>
      </template>
      <el-form v-loading="loading" :model="form" label-width="120px" class="form">
        <el-form-item label="城市名">
          <el-input v-model="form.cityName" maxlength="64" />
        </el-form-item>
        <el-form-item label="中心纬度">
          <el-input-number v-model="form.centerLatitude" :precision="7" :step="0.001" controls-position="right" class="w240" />
        </el-form-item>
        <el-form-item label="中心经度">
          <el-input-number v-model="form.centerLongitude" :precision="7" :step="0.001" controls-position="right" class="w240" />
        </el-form-item>
        <el-form-item label="默认缩放">
          <el-input-number v-model="form.defaultScale" :min="3" :max="20" controls-position="right" class="w240" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="saving" @click="save">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import * as api from '@/api/adminMapConfig'
import type { MapConfig } from '@/types/admin'

const loading = ref(false)
const saving = ref(false)
const form = reactive<MapConfig>({
  cityName: '武汉',
  centerLatitude: 30.482,
  centerLongitude: 114.08,
  defaultScale: 12,
})

async function load() {
  loading.value = true
  try {
    const c = await api.mapConfigGet()
    Object.assign(form, c)
  } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  try {
    await api.mapConfigUpdate(form)
    ElMessage.success('已保存')
  } finally {
    saving.value = false
  }
}

onMounted(() => load())
</script>

<style scoped>
.page {
  max-width: 640px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}
.card {
  border-radius: 12px;
  border: none;
}
.title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}
.form {
  padding-top: 8px;
}
.w240 {
  width: 240px;
}
</style>
