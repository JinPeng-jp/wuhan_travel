<template>
  <div class="user-detail-page">
    <AdminPageHero label="用户与风控" title="用户详情" description="查看用户资料、互动数据；封禁后无法收藏、打卡、评论与反馈。">
      <template #end>
        <el-button size="large" :icon="ArrowLeft" @click="$router.push('/user')">返回列表</el-button>
      </template>
    </AdminPageHero>

    <el-card v-loading="loading" class="main-card" shadow="hover">
      <div v-if="detail" class="detail-body">
        <section class="section profile-section">
          <div class="section-head">
            <div class="avatar-wrap" aria-hidden="true">
              <span class="avatar-char">{{ nicknameInitial }}</span>
            </div>
            <div class="profile-meta">
              <div class="profile-name-row">
                <span class="profile-name">{{ detail.nickname || '未设置昵称' }}</span>
                <el-tag class="id-badge" type="info" effect="plain" round>ID {{ detail.id }}</el-tag>
                <el-tag :type="detail.status === 1 ? 'success' : 'danger'" effect="light" round>
                  {{ detail.status === 1 ? '账号正常' : '账号已封禁' }}
                </el-tag>
              </div>
            </div>
          </div>

          <el-descriptions :column="2" border class="info-descriptions" size="default">
            <el-descriptions-item label="脱敏 OpenID" :span="1">{{ detail.openidMasked }}</el-descriptions-item>
            <el-descriptions-item label="昵称" :span="1">{{ detail.nickname ?? '—' }}</el-descriptions-item>
            <el-descriptions-item label="账号状态" :span="1">
              <el-tag :type="detail.status === 1 ? 'success' : 'danger'" effect="light" round>
                {{ detail.status === 1 ? '正常' : '封禁' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="注册时间" :span="1">{{ formatCnDateTime(detail.createTime) }}</el-descriptions-item>
            <el-descriptions-item v-if="detail.banReason" label="封禁原因" :span="2">{{ detail.banReason }}</el-descriptions-item>
            <el-descriptions-item v-if="detail.banUntil" label="封禁至" :span="2">
              {{ formatCnDateTime(detail.banUntil) }}
            </el-descriptions-item>
          </el-descriptions>
        </section>

        <section class="section">
          <h3 class="section-title">数据概览</h3>
          <el-row :gutter="14" class="stat-row">
            <el-col :xs="12" :sm="6">
              <div class="stat-card stat-card--fav">
                <el-icon class="stat-icon" :size="22"><Star /></el-icon>
                <div class="stat-body">
                  <div class="stat-num">{{ detail.stats.favoriteCount }}</div>
                  <div class="stat-label">收藏</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card stat-card--cmt">
                <el-icon class="stat-icon" :size="22"><ChatDotRound /></el-icon>
                <div class="stat-body">
                  <div class="stat-num">{{ detail.stats.commentCount }}</div>
                  <div class="stat-label">评论</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card stat-card--chk">
                <el-icon class="stat-icon" :size="22"><Location /></el-icon>
                <div class="stat-body">
                  <div class="stat-num">{{ detail.stats.checkinCount }}</div>
                  <div class="stat-label">打卡</div>
                </div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="6">
              <div class="stat-card stat-card--fb">
                <el-icon class="stat-icon" :size="22"><ChatLineRound /></el-icon>
                <div class="stat-body">
                  <div class="stat-num">{{ detail.stats.feedbackCount }}</div>
                  <div class="stat-label">反馈</div>
                </div>
              </div>
            </el-col>
          </el-row>
        </section>

        <section class="section ban-section">
          <el-button v-if="detail.status === 1" type="danger" plain @click="ban">封禁用户</el-button>
          <el-button v-else type="success" plain @click="unban">解除封禁</el-button>
        </section>

        <el-tabs v-model="activeTab" class="data-tabs" @tab-change="onTabChange">
          <el-tab-pane label="评论" name="comments">
            <div class="table-x-scroll">
              <el-table
                v-loading="tabLoading.comments"
                :data="comments"
                class="data-table data-user-tables"
                border
                stripe
              >
                <el-table-column label="序号" width="56" align="center" header-align="center">
                  <template #default="{ $index }">{{ (cPage - 1) * cSize + $index + 1 }}</template>
                </el-table-column>
                <el-table-column
                  prop="scenicName"
                  label="评论对象"
                  min-width="140"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="类型" min-width="125" align="center" header-align="center">
                  <template #default="{ row }">
                    <span
                      :class="[
                        'wk-pill',
                        commentMergedSourceIsStrategy(row) ? 'wk-pill--strategy' : 'wk-pill--wuhan',
                      ]"
                    >
                      {{ commentMergedSourceText(row) }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="content"
                  label="评论内容"
                  min-width="100"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="状态" min-width="80" align="center" header-align="center">
                  <template #default="{ row }">
                    <div class="cell-tag-wrap">
                      <el-tooltip v-if="row.status === 2 && row.hiddenReason" :content="row.hiddenReason" placement="top">
                        <el-tag :type="commentStatusTagType(row.status)" effect="light" round>
                          {{ commentStatusLabel(row.status) }}
                        </el-tag>
                      </el-tooltip>
                      <el-tag v-else :type="commentStatusTagType(row.status)" effect="light" round>
                        {{ commentStatusLabel(row.status) }}
                      </el-tag>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="officialReply"
                  label="官方回复"
                  min-width="118"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="评论时间" min-width="118" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
                </el-table-column>
                <el-table-column label="回复时间" min-width="118" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.officialReplyTime) }}</template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pager">
              <el-pagination
                v-model:current-page="cPage"
                v-model:page-size="cSize"
                :total="cTotal"
                :page-sizes="[10, 20]"
                layout="total, sizes, prev, pager, next"
                background
                @current-change="loadComments"
                @size-change="onCommentsSizeChange"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane label="收藏" name="favorites">
            <div class="table-x-scroll">
              <el-table
                v-loading="tabLoading.favorites"
                :data="favorites"
                class="data-table data-user-tables"
                border
                stripe
              >
                <el-table-column label="序号" width="56" align="center" header-align="center">
                  <template #default="{ $index }">{{ (fPage - 1) * fSize + $index + 1 }}</template>
                </el-table-column>
                <el-table-column
                  prop="scenicName"
                  label="地点名称"
                  min-width="140"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="品类" min-width="140" align="center" header-align="center">
                  <template #default="{ row }">
                    <span class="wk-pill wk-pill--wuhan">{{ favoriteCategoryPillText(row) }}</span>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="location"
                  label="地址"
                  min-width="140"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="收藏时间" min-width="140" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pager">
              <el-pagination
                v-model:current-page="fPage"
                v-model:page-size="fSize"
                :total="fTotal"
                :page-sizes="[10, 20]"
                layout="total, sizes, prev, pager, next"
                background
                @current-change="loadFavorites"
                @size-change="onFavoritesSizeChange"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane label="打卡" name="checkins">
            <div class="table-x-scroll">
              <el-table
                v-loading="tabLoading.checkins"
                :data="checkins"
                class="data-table data-user-tables"
                border
                stripe
              >
                <el-table-column label="序号" width="56" align="center" header-align="center">
                  <template #default="{ $index }">{{ (kPage - 1) * kSize + $index + 1 }}</template>
                </el-table-column>
                <el-table-column
                  prop="scenicName"
                  label="地点名称"
                  min-width="140"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="品类" min-width="140" align="center" header-align="center">
                  <template #default="{ row }">
                    <span class="wk-pill wk-pill--wuhan">{{ favoriteCategoryPillText(row) }}</span>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="location"
                  label="地址"
                  min-width="140"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="打卡时间" min-width="140" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pager">
              <el-pagination
                v-model:current-page="kPage"
                v-model:page-size="kSize"
                :total="kTotal"
                :page-sizes="[10, 20]"
                layout="total, sizes, prev, pager, next"
                background
                @current-change="loadCheckins"
                @size-change="onCheckinsSizeChange"
              />
            </div>
          </el-tab-pane>

          <el-tab-pane label="反馈" name="feedbacks">
            <div class="table-x-scroll">
              <el-table
                v-loading="tabLoading.feedbacks"
                :data="feedbacks"
                class="data-table data-user-tables"
                border
                stripe
                empty-text="暂无投诉反馈"
              >
                <el-table-column label="序号" width="40" align="center" header-align="center">
                  <template #default="{ $index }">{{ (fbPage - 1) * fbSize + $index + 1 }}</template>
                </el-table-column>
                <el-table-column
                  prop="content"
                  label="投诉内容"
                  min-width="130"
                  align="center"
                  header-align="center"
                  show-overflow-tooltip
                />
                <el-table-column label="进度" width="150" align="center" header-align="center">
                  <template #default="{ row }">
                    <div class="cell-tag-wrap">
                      <el-tag :type="flowTagType(row)" effect="light" round class="fb-status-tag">
                        {{ flowLabel(row) }}
                      </el-tag>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="公开答复" min-width="150" align="center" header-align="center" show-overflow-tooltip>
                  <template #default="{ row }">{{ row.adminReply || '—' }}</template>
                </el-table-column>
                <el-table-column label="用户满意" width="88" align="center" header-align="center">
                  <template #default="{ row }">
                    <el-tag
                      v-if="userSatisfiedLabel(row) !== '—'"
                      :type="userSatisfiedTagType(row)"
                      effect="plain"
                      round
                      size="small"
                    >
                      {{ userSatisfiedLabel(row) }}
                    </el-tag>
                    <span v-else class="cell-muted">—</span>
                  </template>
                </el-table-column>
                <el-table-column label="不满意说明" min-width="100" align="center" header-align="center" show-overflow-tooltip>
                  <template #default="{ row }">{{ unsatisfiedNoteDisplay(row) }}</template>
                </el-table-column>
                <el-table-column label="提交时间" width="140" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.createTime) }}</template>
                </el-table-column>
                <el-table-column label="最近处理" width="140" align="center" header-align="center">
                  <template #default="{ row }">{{ formatCnDateTime(row.handledAt) }}</template>
                </el-table-column>
              </el-table>
            </div>
            <div class="pager">
              <el-pagination
                v-model:current-page="fbPage"
                v-model:page-size="fbSize"
                :total="fbTotal"
                :page-sizes="[10, 20]"
                layout="total, sizes, prev, pager, next"
                background
                @current-change="loadFeedbacks"
                @size-change="onFeedbacksSizeChange"
              />
            </div>
          </el-tab-pane>
        </el-tabs>

        <el-dialog
          v-model="fbDlg"
          :title="`处理反馈 #${fbPatchId}`"
          width="560px"
          class="fb-handle-dialog"
          destroy-on-close
          @closed="resetFbPatch"
        >
          <el-alert type="info" :closable="false" show-icon class="fb-dlg-tip">
            <template #default>
              <span>
                「公开答复」展示在小程序；提交后进入「待用户确认」。用户可<strong>满意结案</strong>或<strong>不满意退回</strong>；退回后请再次填写公开答复。
              </span>
            </template>
          </el-alert>
          <el-form label-position="top" class="fb-dlg-form">
            <el-form-item label="用户投诉原文">
              <el-input :model-value="fbDlgContent" type="textarea" :rows="3" readonly />
            </el-form-item>
            <el-form-item label="公开答复（用户可见）" required>
              <el-input
                v-model="fbPatch.adminReply"
                type="textarea"
                :rows="4"
                maxlength="2000"
                show-word-limit
                placeholder="例如：感谢您的反馈，我们已安排核实并改进…"
              />
            </el-form-item>
            <el-form-item label="内部备注（仅管理端）">
              <el-input
                v-model="fbPatch.handleRemark"
                type="textarea"
                :rows="2"
                maxlength="1000"
                show-word-limit
                placeholder="可选，不对用户展示"
              />
            </el-form-item>
            <el-form-item label="工单状态">
              <el-select v-model="fbPatch.status" placeholder="不修改则保持原逻辑" clearable style="width: 100%">
                <el-option label="待处理（0）" :value="0" />
                <el-option label="待用户确认（1）" :value="1" />
                <el-option label="已结束（2）— 直接结案" :value="2" />
              </el-select>
              <p class="fb-field-hint">若填写了公开答复且未选状态，将自动设为「待用户确认」。</p>
            </el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="fbDlg = false">取消</el-button>
            <el-button type="primary" :loading="fbSaving" @click="submitFbPatch">保存</el-button>
          </template>
        </el-dialog>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Star, ChatDotRound, Location, ChatLineRound } from '@element-plus/icons-vue'
import * as fbApi from '@/api/adminFeedback'
import * as api from '@/api/adminUser'
import type { AdminUserDetail, Checkin, Comment, Favorite, Feedback } from '@/types/admin'
import { formatCnDateTime } from '@/utils/datetime'
import {
  flowLabel,
  flowTagType,
  unsatisfiedNoteDisplay,
  userSatisfiedLabel,
  userSatisfiedTagType,
} from '@/utils/feedbackDisplay'
import AdminPageHero from '@/components/admin/AdminPageHero.vue'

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

const fbDlg = ref(false)
const fbPatchId = ref(0)
const fbDlgContent = ref('')
const fbSaving = ref(false)
const fbPatch = reactive<{ adminReply: string; handleRemark: string; status: number | undefined }>({
  adminReply: '',
  handleRemark: '',
  status: undefined,
})

const tabLoading = reactive({
  comments: false,
  favorites: false,
  checkins: false,
  feedbacks: false,
})

const nicknameInitial = computed(() => {
  const n = detail.value?.nickname?.trim()
  if (!n) return '?'
  return n.slice(0, 1).toUpperCase()
})

/** 评论：1 正常 2 屏蔽 3 已删除（与后端一致） */
function commentStatusLabel(status: number | null | undefined) {
  if (status === 1) return '正常'
  if (status === 2) return '屏蔽'
  if (status === 3) return '已删除'
  return status != null ? `未知(${status})` : '—'
}

function commentStatusTagType(status: number | null | undefined): 'success' | 'warning' | 'info' | 'danger' {
  if (status === 1) return 'success'
  if (status === 2) return 'warning'
  if (status === 3) return 'info'
  return 'info'
}

/** 评论来源标签：攻略 → 精选攻略；POI → 玩转武汉·品类 */
function commentMergedSourceIsStrategy(row: Comment): boolean {
  return row.strategyId != null && Number(row.strategyId) > 0
}

function commentMergedSourceText(row: Comment): string {
  if (commentMergedSourceIsStrategy(row)) return '精选攻略'
  const cat = (row.poiCategoryName || '').trim()
  if (cat) return `玩转武汉·${cat}`
  return '玩转武汉'
}

/** 收藏 / 打卡品类标签 */
function favoriteCategoryPillText(row: Favorite | Checkin): string {
  const cat = (row.poiCategoryName || '').trim()
  if (cat) return `玩转武汉·${cat}`
  return '玩转武汉'
}

function openFbHandle(row: Feedback) {
  fbPatchId.value = row.id!
  fbDlgContent.value = row.content || ''
  fbPatch.adminReply = row.adminReply || ''
  fbPatch.handleRemark = row.handleRemark || ''
  fbPatch.status = undefined
  fbDlg.value = true
}

function resetFbPatch() {
  fbPatch.adminReply = ''
  fbPatch.handleRemark = ''
  fbPatch.status = undefined
  fbDlgContent.value = ''
}

async function submitFbPatch() {
  const body: { status?: number; handleRemark?: string; adminReply?: string } = {}
  if (fbPatch.handleRemark.trim()) body.handleRemark = fbPatch.handleRemark.trim()
  if (fbPatch.adminReply.trim()) body.adminReply = fbPatch.adminReply.trim()
  if (typeof fbPatch.status === 'number') body.status = fbPatch.status

  if (Object.keys(body).length === 0) {
    ElMessage.warning('请至少填写公开答复、内部备注或选择状态')
    return
  }

  fbSaving.value = true
  try {
    await fbApi.feedbackPatch(fbPatchId.value, body)
    ElMessage.success('已保存')
    fbDlg.value = false
    await loadFeedbacks()
  } catch {
    /* http 层已提示 */
  } finally {
    fbSaving.value = false
  }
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
  await ElMessageBox.confirm('封禁后该用户无法收藏、打卡、评论与提交反馈。', '确认封禁', { type: 'warning' })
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
.user-detail-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 8px 4px 28px;
}

.main-card {
  border: none;
  overflow: visible;
}

.detail-body {
  padding-top: 2px;
}

.section {
  margin-bottom: 24px;
}

.section-title {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.profile-section {
  background: linear-gradient(180deg, #f8fafc 0%, #fff 48%);
  border-radius: 12px;
  border: 1px solid #ebeef5;
  padding: 20px 20px 8px;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.avatar-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 22px;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.35);
}

.avatar-char {
  line-height: 1;
}

.profile-meta {
  min-width: 0;
}

.profile-name-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.profile-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.id-badge {
  font-weight: 500;
}

.info-descriptions {
  margin-top: 4px;
}

.info-descriptions :deep(.el-descriptions__label) {
  width: 120px;
  font-weight: 500;
  color: #606266;
}

.stat-row {
  margin-left: 0 !important;
  margin-right: 0 !important;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  margin-bottom: 14px;
  background: #fff;
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
}

.stat-card:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
  border-color: #dcdfe6;
}

.stat-card--fav .stat-icon {
  color: #e6a23c;
}
.stat-card--cmt .stat-icon {
  color: #409eff;
}
.stat-card--chk .stat-icon {
  color: #67c23a;
}
.stat-card--fb .stat-icon {
  color: #909399;
}

.stat-body {
  min-width: 0;
}

.stat-num {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.ban-section {
  padding: 4px 0 8px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 8px;
}

.data-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.data-tabs :deep(.el-tabs__content) {
  padding: 16px 0 0;
  min-width: 0;
}

.table-x-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: visible;
  -webkit-overflow-scrolling: touch;
  border-radius: 8px;
}

.data-table {
  --el-table-border-color: transparent;
}

.data-user-tables {
  width: 100%;
}

.data-user-tables :deep(table) {
  table-layout: fixed;
  width: 100%;
}

.wk-pill {
  display: inline-block;
  max-width: 100%;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
  word-break: break-word;
  box-sizing: border-box;
}

.wk-pill--wuhan {
  color: #1890ff;
  background: #e6f7ff;
  border: 1px solid #bae7ff;
}

.wk-pill--strategy {
  color: #722ed1;
  background: #f9f0ff;
  border: 1px solid #d3adf7;
}

.cell-tag-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  padding: 2px 0;
}

.fb-status-tag {
  white-space: normal !important;
  height: auto !important;
  line-height: 1.35 !important;
  padding: 6px 12px !important;
  text-align: center;
  max-width: 100%;
}

.cell-muted {
  color: #c0c4cc;
  font-size: 13px;
}

.fb-dlg-tip {
  margin-bottom: 16px;
}

.fb-dlg-form {
  margin-top: 4px;
}

.fb-field-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #909399;
  line-height: 1.45;
}

.data-table :deep(.el-table__header th) {
  background: #fafafa;
  font-weight: 600;
  color: #606266;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
</style>
