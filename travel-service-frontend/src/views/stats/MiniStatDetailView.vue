<template>
  <div class="detail-page">
    <AdminPageHero label="统计信息" :title="headline" description="分页浏览汇总流水；从数据概览页点击指标卡片进入。">
      <template #end>
        <el-button size="large" :icon="ArrowLeft" @click="goBack">返回概览</el-button>
      </template>
    </AdminPageHero>

    <el-card class="card" shadow="hover" v-loading="loading">
      <!-- 详情页浏览 -->
      <el-table
        v-if="metric === 'page-views'"
        :data="recordsPv"
        class="detail-table"
        border
        stripe
        empty-text="暂无记录"
      >
        <el-table-column prop="id" label="序号" width="80" align="center" header-align="center" />
        <el-table-column prop="createTime" label="访问时间" width="178" align="center" header-align="center" :formatter="fmtTime" />
        <el-table-column label="内容类型" width="168" align="center" header-align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="pageViewTagType(row.targetType)" effect="light" round>
              {{ pageViewContentLabel(row) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetTitle" label="内容名称" min-width="200" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="targetId" label="内容编号" width="100" align="center" header-align="center" />
        <el-table-column prop="userNickname" label="用户昵称" width="120" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="userId" label="用户编号" width="100" align="center" header-align="center" />
      </el-table>

      <!-- 收藏 + 点赞 -->
      <el-table
        v-else-if="metric === 'fav-likes'"
        :data="recordsFl"
        class="detail-table"
        border
        stripe
        empty-text="暂无记录"
      >
        <el-table-column prop="id" label="序号" width="80" align="center" header-align="center" />
        <el-table-column prop="createTime" label="时间" width="178" align="center" header-align="center" :formatter="fmtTime" />
        <el-table-column label="类型" width="120" align="center" header-align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.kind === 'STRATEGY_LIKE' ? 'warning' : 'success'" effect="light" round>
              {{ row.kind === 'STRATEGY_LIKE' ? '攻略点赞' : '地点收藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetTitle" label="对象名称" min-width="200" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="refId" label="内容编号" width="100" align="center" header-align="center" />
        <el-table-column prop="userNickname" label="用户昵称" width="120" align="center" header-align="center" show-overflow-tooltip />
      </el-table>

      <!-- 地点打卡 -->
      <el-table
        v-else-if="metric === 'poi-checkins'"
        :data="recordsCk"
        class="detail-table"
        border
        stripe
        empty-text="暂无记录"
      >
        <el-table-column prop="id" label="序号" width="80" align="center" header-align="center" />
        <el-table-column prop="createTime" label="打卡时间" width="178" align="center" header-align="center" :formatter="fmtTime" />
        <el-table-column label="内容类型" width="168" align="center" header-align="center">
          <template #default="{ row }">
            <el-tag size="small" type="success" effect="light" round>
              {{ row.contentTypeLabel || '—' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetTitle" label="地点名称" min-width="220" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="poiId" label="地点编号" width="100" align="center" header-align="center" />
        <el-table-column prop="userNickname" label="用户昵称" width="120" align="center" header-align="center" show-overflow-tooltip />
      </el-table>

      <!-- 评论 -->
      <el-table
        v-else-if="metric === 'app-comments'"
        :data="recordsCm"
        class="detail-table"
        border
        stripe
        empty-text="暂无记录"
      >
        <el-table-column prop="id" label="序号" width="80" align="center" header-align="center" />
        <el-table-column prop="createTime" label="评论时间" width="178" align="center" header-align="center" :formatter="fmtTime" />
        <el-table-column label="内容类型" width="168" align="center" header-align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="commentContentTagType(row)" effect="light" round>
              {{ row.contentTypeLabel || '—' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetTitle" label="对象名称" min-width="160" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="contentPreview" label="内容摘要" min-width="220" align="center" header-align="center" show-overflow-tooltip />
        <el-table-column prop="userNickname" label="用户昵称" width="120" align="center" header-align="center" show-overflow-tooltip />
      </el-table>

      <div v-else class="bad-metric">
        <el-empty description="未知的统计类型" />
      </div>

      <div v-if="metricOk" class="pager-wrap">
        <el-pagination
          background
          layout="total, prev, pager, next, sizes"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          v-model:current-page="page"
          v-model:page-size="size"
          @current-change="load"
          @size-change="onSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import AdminPageHero from '@/components/admin/AdminPageHero.vue'
import type { TagProps } from 'element-plus'
import * as api from '@/api/adminStats'
import type {
  StatAppCommentRow,
  StatFavLikeRow,
  StatPageViewRow,
  StatPoiCheckinRow,
} from '@/types/admin'

const route = useRoute()
const router = useRouter()

const metric = computed(() => String(route.params.metric || ''))

const metricOk = computed(() =>
  ['page-views', 'fav-likes', 'poi-checkins', 'app-comments'].includes(metric.value),
)

const headline = computed(() => {
  switch (metric.value) {
    case 'page-views':
      return '详情页浏览明细'
    case 'fav-likes':
      return '收藏与攻略点赞明细'
    case 'poi-checkins':
      return '地点打卡明细（玩转武汉）'
    case 'app-comments':
      return '地点与攻略评论明细'
    default:
      return '统计明细'
  }
})

/** 后端 target_type → 用户可读中文（仅作无 contentTypeLabel 时的兜底） */
const PAGE_VIEW_TYPE_LABELS: Record<string, string> = {
  SCENIC: '玩转武汉·特色景点',
  POI: '玩转武汉',
  ACTIVITY: '活动日历',
  STRATEGY: '精选攻略',
  FEEDBACK: '反馈与投诉',
}

function pageViewContentLabel(row: StatPageViewRow): string {
  const fromApi = row.contentTypeLabel?.trim()
  if (fromApi) return fromApi
  return pageViewTypeLabel(row.targetType)
}

function pageViewTypeLabel(raw: string | null | undefined): string {
  if (raw == null || raw === '') return '—'
  const k = String(raw).trim().toUpperCase()
  return PAGE_VIEW_TYPE_LABELS[k] ?? `其他（${raw}）`
}

function commentContentTagType(row: StatAppCommentRow): TagProps['type'] {
  const t = row.contentTypeLabel?.trim() ?? ''
  if (t === '精选攻略' || row.kind === 'STRATEGY') return 'warning'
  if (t.startsWith('玩转武汉')) return 'success'
  return 'primary'
}

function pageViewTagType(raw: string | null | undefined): TagProps['type'] {
  const k = String(raw ?? '')
    .trim()
    .toUpperCase()
  switch (k) {
    case 'SCENIC':
      return 'primary'
    case 'POI':
      return 'success'
    case 'ACTIVITY':
      return 'warning'
    case 'STRATEGY':
      return 'danger'
    case 'FEEDBACK':
      return 'info'
    default:
      return 'info'
  }
}

const loading = ref(false)
const total = ref(0)
const page = ref(1)
const size = ref(20)

const recordsPv = ref<StatPageViewRow[]>([])
const recordsFl = ref<StatFavLikeRow[]>([])
const recordsCk = ref<StatPoiCheckinRow[]>([])
const recordsCm = ref<StatAppCommentRow[]>([])

function goBack() {
  router.push('/wuhan/stats/scenic')
}

function fmtTime(_row: Record<string, unknown>, _col: unknown, cell: string) {
  if (!cell) return '—'
  return cell.replace('T', ' ').slice(0, 19)
}

async function load() {
  if (!metricOk.value) return
  loading.value = true
  try {
    const p = page.value
    const s = size.value
    if (metric.value === 'page-views') {
      const pr = await api.statsMiniPageViewsDetail(p, s)
      total.value = Number(pr.total) || 0
      recordsPv.value = pr.records || []
    } else if (metric.value === 'fav-likes') {
      const pr = await api.statsMiniFavLikesDetail(p, s)
      total.value = Number(pr.total) || 0
      recordsFl.value = pr.records || []
    } else if (metric.value === 'poi-checkins') {
      const pr = await api.statsMiniPoiCheckinsDetail(p, s)
      total.value = Number(pr.total) || 0
      recordsCk.value = pr.records || []
    } else if (metric.value === 'app-comments') {
      const pr = await api.statsMiniAppCommentsDetail(p, s)
      total.value = Number(pr.total) || 0
      recordsCm.value = pr.records || []
    }
  } finally {
    loading.value = false
  }
}

function onSizeChange() {
  page.value = 1
  load()
}

watch(
  () => route.params.metric,
  () => {
    page.value = 1
    load()
  },
)

onMounted(() => load())
</script>

<style scoped>
.detail-page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 8px 4px 40px;
}

.card {
  border-radius: 16px;
  border: none;
  overflow: hidden;
}

.detail-table {
  width: 100%;
}

.detail-table :deep(.el-table__header th) {
  background: linear-gradient(180deg, #f1f5f9 0%, #e2e8f0 100%) !important;
  color: #334155;
  font-weight: 600;
  font-size: 13px;
}

.detail-table :deep(.el-table__header th),
.detail-table :deep(.el-table__body td) {
  text-align: center !important;
}

.detail-table :deep(.el-table__body td .cell) {
  line-height: 1.5;
  padding-top: 10px;
  padding-bottom: 10px;
}

.detail-table :deep(.el-table__row:hover > td) {
  background: #f8fafc !important;
}

.pager-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 18px;
  padding-top: 4px;
}

.bad-metric {
  padding: 24px 0;
}
</style>
