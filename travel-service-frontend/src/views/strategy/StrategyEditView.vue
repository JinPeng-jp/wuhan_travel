<template>
  <div class="page">
    <el-card shadow="hover" class="card">
      <template #header>
        <div class="head">
          <h2 class="title">{{ isNew ? '新建攻略' : '编辑攻略' }}</h2>
          <el-button @click="router.push('/strategy')">返回</el-button>
        </div>
      </template>
      <el-tabs v-model="tab" type="border-card">
        <el-tab-pane label="内容" name="main">
          <el-form v-loading="loading" :model="form" label-width="100px" class="form">
            <el-form-item label="标题" required>
              <el-input v-model="form.title" maxlength="200" show-word-limit />
            </el-form-item>
            <el-form-item label="摘要">
              <el-input v-model="form.summary" type="textarea" :rows="3" maxlength="500" show-word-limit />
            </el-form-item>
            <el-form-item label="作者">
              <el-input v-model="form.authorName" maxlength="64" />
            </el-form-item>
            <el-form-item label="标签">
              <el-input v-model="form.tag" maxlength="32" />
            </el-form-item>
            <el-form-item label="封面">
              <div class="cover-row">
                <el-image v-if="form.coverImage" :src="form.coverImage" class="thumb" fit="cover" />
                <el-upload :show-file-list="false" accept="image/*" :http-request="onCoverUpload">
                  <el-button type="primary" plain>上传封面</el-button>
                </el-upload>
              </div>
            </el-form-item>
            <el-form-item label="正文">
              <el-input v-model="form.content" type="textarea" :rows="14" placeholder="支持 Markdown / 纯文本" />
            </el-form-item>
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio :label="0">草稿</el-radio>
                <el-radio :label="1">发布</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="save">保存</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="用户评论" name="comments" :disabled="isNew">
          <p v-if="isNew" class="hint">保存攻略后可管理评论。</p>
          <CommentManagePanel v-else-if="form.id" :host="{ kind: 'strategy', strategyId: form.id }" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { UploadRequestOptions } from 'element-plus'
import * as api from '@/api/adminStrategy'
import type { Strategy } from '@/types/admin'
import CommentManagePanel from '@/components/admin/CommentManagePanel.vue'

const route = useRoute()
const router = useRouter()
const isNew = computed(() => route.params.id === 'new')
const loading = ref(false)
const saving = ref(false)
const tab = ref('main')
const form = reactive<Strategy>({
  title: '',
  summary: '',
  coverImage: '',
  authorName: '',
  tag: '',
  content: '',
  likeCount: 0,
  status: 0,
})

async function load() {
  if (isNew.value) {
    Object.assign(form, {
      id: undefined,
      title: '',
      summary: '',
      coverImage: '',
      authorName: '',
      tag: '',
      content: '',
      likeCount: 0,
      status: 0,
    })
    return
  }
  loading.value = true
  try {
    const s = await api.strategyDetail(Number(route.params.id))
    Object.assign(form, s)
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
      const c = await api.strategyCreate(form)
      ElMessage.success('已创建')
      await router.replace(`/strategy/edit/${c.id}`)
    } else {
      await api.strategyUpdate(Number(route.params.id), form)
      ElMessage.success('已保存')
    }
  } finally {
    saving.value = false
  }
}

async function onCoverUpload(opt: UploadRequestOptions) {
  if (isNew.value) {
    ElMessage.warning('请先保存攻略再上传封面')
    opt.onError?.(new Error('skip') as never)
    return
  }
  try {
    const id = Number(route.params.id)
    const s = await api.strategyUploadCover(id, opt.file as File)
    form.coverImage = s.coverImage ?? ''
    ElMessage.success('封面上传成功')
    opt.onSuccess?.({} as never)
  } catch (e) {
    opt.onError?.(e as never)
  }
}

watch(() => route.params.id, load)
onMounted(() => load())
</script>

<style scoped>
.page {
  max-width: 960px;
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
  padding-top: 8px;
}
.cover-row {
  display: flex;
  align-items: center;
  gap: 16px;
}
.thumb {
  width: 120px;
  height: 80px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}
.hint {
  color: #909399;
  font-size: 14px;
}
</style>
