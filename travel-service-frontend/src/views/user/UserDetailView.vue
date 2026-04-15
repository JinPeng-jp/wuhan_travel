<template>

  <el-card v-loading="loading" shadow="never" class="user-detail">

    <template #header>

      <div class="head">

        <span>用户详情 #{{ id }}</span>

        <el-button @click="$router.push('/user')">返回列表</el-button>

      </div>

    </template>

    <div v-if="detail">

      <div class="profile-block">

        <el-descriptions title="基本信息" :column="2" border>

          <el-descriptions-item label="脱敏 OpenID">{{ detail.openidMasked }}</el-descriptions-item>

          <el-descriptions-item label="昵称">{{ detail.nickname ?? '—' }}</el-descriptions-item>

          <el-descriptions-item label="账号状态">

            <el-tag :type="detail.status === 1 ? 'success' : 'danger'">

              {{ detail.status === 1 ? '正常' : '封禁' }}

            </el-tag>

          </el-descriptions-item>

          <el-descriptions-item label="注册时间">{{ formatCnDateTime(detail.createTime) }}</el-descriptions-item>

          <el-descriptions-item v-if="detail.banReason" label="封禁原因" :span="2">

            {{ detail.banReason }}

          </el-descriptions-item>

          <el-descriptions-item v-if="detail.banUntil" label="封禁至">

            {{ formatCnDateTime(detail.banUntil) }}

          </el-descriptions-item>

        </el-descriptions>

      </div>



      <div class="stats-block">

        <div class="block-title">数据概览</div>

        <el-row :gutter="16">

          <el-col :xs="12" :sm="6">

            <div class="stat-card">

              <div class="stat-num">{{ detail.stats.favoriteCount }}</div>

              <div class="stat-label">收藏</div>

            </div>

          </el-col>

          <el-col :xs="12" :sm="6">

            <div class="stat-card">

              <div class="stat-num">{{ detail.stats.commentCount }}</div>

              <div class="stat-label">评论</div>

            </div>

          </el-col>

          <el-col :xs="12" :sm="6">

            <div class="stat-card">

              <div class="stat-num">{{ detail.stats.checkinCount }}</div>

              <div class="stat-label">打卡</div>

            </div>

          </el-col>

          <el-col :xs="12" :sm="6">

            <div class="stat-card">

              <div class="stat-num">{{ detail.stats.feedbackCount }}</div>

              <div class="stat-label">反馈</div>

            </div>

          </el-col>

        </el-row>

      </div>



      <div class="ban">

        <el-button v-if="detail.status === 1" type="danger" @click="ban">封禁用户</el-button>

        <el-button v-else type="success" @click="unban">解封</el-button>

      </div>



      <el-tabs v-model="activeTab" type="border-card" class="tabs-block" @tab-change="onTabChange">

        <el-tab-pane label="评论" name="comments">

          <el-table v-loading="tabLoading.comments" :data="comments" border stripe>

            <el-table-column prop="id" label="ID" width="72" />

            <el-table-column prop="scenicName" label="景点" min-width="120" show-overflow-tooltip />

            <el-table-column prop="content" label="内容" min-width="140" show-overflow-tooltip />

            <el-table-column prop="status" label="状态" width="72" />

            <el-table-column prop="officialReply" label="官方回复" width="120" show-overflow-tooltip />

            <el-table-column label="评论时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>

            </el-table-column>

            <el-table-column label="回复时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.officialReplyTime) }}</template>

            </el-table-column>

          </el-table>

          <div class="pager">

            <el-pagination

              v-model:current-page="cPage"

              v-model:page-size="cSize"

              :total="cTotal"

              :page-sizes="[10, 20]"

              layout="total, sizes, prev, pager, next"

              @current-change="loadComments"

              @size-change="onCommentsSizeChange"

            />

          </div>

        </el-tab-pane>



        <el-tab-pane label="收藏" name="favorites">

          <el-table v-loading="tabLoading.favorites" :data="favorites" border stripe>

            <el-table-column prop="id" label="ID" width="72" />

            <el-table-column prop="scenicId" label="景点ID" width="96" />

            <el-table-column prop="scenicName" label="景点名称" min-width="120" show-overflow-tooltip />

            <el-table-column prop="location" label="地址" min-width="160" show-overflow-tooltip />

            <el-table-column label="收藏时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>

            </el-table-column>

          </el-table>

          <div class="pager">

            <el-pagination

              v-model:current-page="fPage"

              v-model:page-size="fSize"

              :total="fTotal"

              :page-sizes="[10, 20]"

              layout="total, sizes, prev, pager, next"

              @current-change="loadFavorites"

              @size-change="onFavoritesSizeChange"

            />

          </div>

        </el-tab-pane>



        <el-tab-pane label="打卡" name="checkins">

          <el-table v-loading="tabLoading.checkins" :data="checkins" border stripe>

            <el-table-column prop="id" label="ID" width="72" />

            <el-table-column prop="scenicId" label="景点ID" width="96" />

            <el-table-column prop="scenicName" label="景点名称" min-width="120" show-overflow-tooltip />

            <el-table-column prop="location" label="地址" min-width="160" show-overflow-tooltip />

            <el-table-column label="打卡时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>

            </el-table-column>

          </el-table>

          <div class="pager">

            <el-pagination

              v-model:current-page="kPage"

              v-model:page-size="kSize"

              :total="kTotal"

              :page-sizes="[10, 20]"

              layout="total, sizes, prev, pager, next"

              @current-change="loadCheckins"

              @size-change="onCheckinsSizeChange"

            />

          </div>

        </el-tab-pane>



        <el-tab-pane label="反馈" name="feedbacks">

          <el-table v-loading="tabLoading.feedbacks" :data="feedbacks" border stripe>

            <el-table-column prop="id" label="ID" width="72" />

            <el-table-column prop="content" label="内容" min-width="180" show-overflow-tooltip />

            <el-table-column label="状态" width="100">

              <template #default="{ row }">{{ feedbackStatusText(row.status) }}</template>

            </el-table-column>

            <el-table-column prop="handleRemark" label="处理备注" min-width="120" show-overflow-tooltip />

            <el-table-column label="提交时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>

            </el-table-column>

            <el-table-column label="处理时间" width="220">

              <template #default="{ row }">{{ formatCnDateTime(row.handledAt) }}</template>

            </el-table-column>

          </el-table>

          <div class="pager">

            <el-pagination

              v-model:current-page="fbPage"

              v-model:page-size="fbSize"

              :total="fbTotal"

              :page-sizes="[10, 20]"

              layout="total, sizes, prev, pager, next"

              @current-change="loadFeedbacks"

              @size-change="onFeedbacksSizeChange"

            />

          </div>

        </el-tab-pane>

      </el-tabs>

    </div>

  </el-card>

</template>



<script setup lang="ts">

import { ref, computed, onMounted, watch, reactive } from 'vue'

import { useRoute } from 'vue-router'

import { ElMessageBox } from 'element-plus'

import * as api from '@/api/adminUser'

import type { AdminUserDetail, Checkin, Comment, Favorite, Feedback } from '@/api/types'

import { formatCnDateTime } from '@/utils/datetime'



const route = useRoute()

const id = computed(() => Number(route.params.id))

const loading = ref(false)

const detail = ref<AdminUserDetail | null>(null)

const activeTab = ref('comments')



const comments = ref<Comment[]>([])

const cPage = ref(1)

const cSize = ref(10)

const cTotal = ref(0)



const favorites = ref<Favorite[]>([])

const fPage = ref(1)

const fSize = ref(10)

const fTotal = ref(0)



const checkins = ref<Checkin[]>([])

const kPage = ref(1)

const kSize = ref(10)

const kTotal = ref(0)



const feedbacks = ref<Feedback[]>([])

const fbPage = ref(1)

const fbSize = ref(10)

const fbTotal = ref(0)



const tabLoading = reactive({

  comments: false,

  favorites: false,

  checkins: false,

  feedbacks: false,

})



function feedbackStatusText(s: number | null | undefined) {

  if (s === 0) return '待处理'

  if (s === 1) return '处理中'

  if (s === 2) return '已关闭'

  return '—'

}



async function loadDetail() {

  loading.value = true

  try {

    detail.value = await api.userDetail(id.value)

  } finally {

    loading.value = false

  }

}



async function loadComments() {

  tabLoading.comments = true

  try {

    const d = await api.userComments(id.value, cPage.value, cSize.value)

    comments.value = d.records

    cTotal.value = d.total

  } finally {

    tabLoading.comments = false

  }

}



async function loadFavorites() {

  tabLoading.favorites = true

  try {

    const d = await api.userFavorites(id.value, fPage.value, fSize.value)

    favorites.value = d.records

    fTotal.value = d.total

  } finally {

    tabLoading.favorites = false

  }

}



async function loadCheckins() {

  tabLoading.checkins = true

  try {

    const d = await api.userCheckins(id.value, kPage.value, kSize.value)

    checkins.value = d.records

    kTotal.value = d.total

  } finally {

    tabLoading.checkins = false

  }

}



async function loadFeedbacks() {

  tabLoading.feedbacks = true

  try {

    const d = await api.userFeedbacks(id.value, fbPage.value, fbSize.value)

    feedbacks.value = d.records

    fbTotal.value = d.total

  } finally {

    tabLoading.feedbacks = false

  }

}



function onCommentsSizeChange() {

  cPage.value = 1

  loadComments()

}

function onFavoritesSizeChange() {

  fPage.value = 1

  loadFavorites()

}

function onCheckinsSizeChange() {

  kPage.value = 1

  loadCheckins()

}

function onFeedbacksSizeChange() {

  fbPage.value = 1

  loadFeedbacks()

}



async function onTabChange(name: string | number) {

  const n = String(name)

  if (n === 'comments') await loadComments()

  else if (n === 'favorites') await loadFavorites()

  else if (n === 'checkins') await loadCheckins()

  else if (n === 'feedbacks') await loadFeedbacks()

}



async function refreshAll() {

  await loadDetail()

  await loadComments()

}



async function ban() {

  await ElMessageBox.confirm('封禁后该用户无法收藏/打卡/评论/反馈', '确认', { type: 'warning' })

  await api.userPatchStatus(id.value, { status: 0, banReason: '管理端封禁' })

  await refreshAll()

}



async function unban() {

  await api.userPatchStatus(id.value, { status: 1, banReason: undefined, banUntil: undefined })

  await refreshAll()

}



watch(id, async () => {

  cPage.value = 1

  fPage.value = 1

  kPage.value = 1

  fbPage.value = 1

  activeTab.value = 'comments'

  await refreshAll()

})



onMounted(async () => {

  await loadDetail()

  await loadComments()

})

</script>



<style scoped>

.user-detail {

  max-width: 1200px;

}

.head {

  display: flex;

  justify-content: space-between;

  align-items: center;

}

.profile-block {

  margin-bottom: 20px;

}

.profile-block :deep(.el-descriptions__title) {

  font-size: 15px;

  font-weight: 600;

  margin-bottom: 12px;

}

.stats-block {

  margin-bottom: 20px;

}

.block-title {

  font-size: 15px;

  font-weight: 600;

  margin-bottom: 12px;

  color: #303133;

}

.stat-card {

  background: linear-gradient(135deg, #f6f8fc 0%, #eef2f9 100%);

  border-radius: 12px;

  padding: 16px 12px;

  text-align: center;

  border: 1px solid #e4e7ed;

}

.stat-num {

  font-size: 26px;

  font-weight: 700;

  color: #409eff;

  line-height: 1.2;

}

.stat-label {

  font-size: 13px;

  color: #909399;

  margin-top: 6px;

}

.ban {

  margin: 8px 0 20px;

}

.tabs-block {

  margin-top: 4px;

}

.tabs-block :deep(.el-tabs__content) {

  padding: 16px;

}

.pager {

  margin-top: 16px;

  display: flex;

  justify-content: flex-end;

}

</style>

