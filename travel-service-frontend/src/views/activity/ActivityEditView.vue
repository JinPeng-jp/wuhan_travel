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
        <el-form-item label="举办场地" required>
          <el-select
            v-model="form.venuePoiId"
            filterable
            clearable
            placeholder="搜索或选择玩转武汉地点"
            class="w-full"
            :loading="poiLoading"
            @change="onVenuePoiChange"
          >
            <el-option
              v-for="opt in poiOptions"
              :key="opt.id"
              :label="opt.label"
              :value="opt.id"
            />
          </el-select>
          <p class="field-hint">从玩转武汉各分类（景点、美食、酒店、书房等）中选择；保存时会写入场地名称与 POI 坐标。</p>
        </el-form-item>
        <el-form-item label="场地名称">
          <el-input v-model="form.venueName" maxlength="200" placeholder="随 POI 自动带出，可微调" />
        </el-form-item>
        <el-form-item label="举办星期" required>
          <el-select v-model="form.cycleWeekday" placeholder="每周固定哪一天" class="w220">
            <el-option v-for="w in weekdayOptions" :key="w.v" :label="w.label" :value="w.v" />
          </el-select>
          <p class="field-hint">活动日历按「每周几」展示；与下方开始/结束时刻组合为完整场次。</p>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-time-picker
            v-model="startClock"
            value-format="HH:mm:ss"
            placeholder="开始时刻"
            class="w220"
            arrow-control
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker
            v-model="endClock"
            value-format="HH:mm:ss"
            placeholder="结束时刻"
            class="w220"
            arrow-control
          />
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
import * as poiApi from '@/api/adminPoi'
import type { Activity } from '@/types/admin'
import type { PoiSpot } from '@/types/admin'

const route = useRoute()
const router = useRouter()
const isNew = computed(() => route.params.id === 'new')
const loading = ref(false)
const saving = ref(false)
const poiLoading = ref(false)
const poiOptions = ref<{ id: number; label: string }[]>([])

/** 与后端存储用同一锚点日期（仅取时刻）；任意周一亦可 */
const TIME_ANCHOR = '2000-01-03'

const weekdayOptions = [
  { v: 1, label: '每周一' },
  { v: 2, label: '每周二' },
  { v: 3, label: '每周三' },
  { v: 4, label: '每周四' },
  { v: 5, label: '每周五' },
  { v: 6, label: '每周六' },
  { v: 7, label: '每周日' },
]

const form = reactive<Activity>({
  title: '',
  tag: '',
  coverImage: '',
  venueName: '',
  venuePoiId: undefined,
  eventDate: undefined,
  cycleWeekday: 6,
  startAt: undefined,
  endAt: undefined,
  description: '',
  feeHint: '',
  organizer: '',
  trafficTip: '',
  status: 1,
  sortWeight: 0,
})

const startClock = ref<string | null>('09:00:00')
const endClock = ref<string | null>('17:00:00')

function jsWeekdayToIso(d: Date): number {
  const sun0 = d.getDay()
  return sun0 === 0 ? 7 : sun0
}

function extractClock(iso: string | null | undefined): string | null {
  if (!iso) return null
  const m = String(iso).match(/T(\d{2}:\d{2}:\d{2})/)
  return m ? m[1] : null
}

function composeAnchorDateTime(clock: string | null | undefined): string | undefined {
  if (!clock) return undefined
  return `${TIME_ANCHOR}T${clock}`
}

async function loadPoiOptions() {
  poiLoading.value = true
  try {
    const acc: { id: number; label: string }[] = []
    let page = 1
    const size = 100
    for (;;) {
      const d = await poiApi.poiPage({ page, size, status: 1 })
      const rec: PoiSpot[] = d.records || []
      for (const r of rec) {
        const id = Number(r.id)
        if (!Number.isFinite(id)) continue
        const cat = (r.categoryName || '地点').trim()
        const name = (r.name || '').trim()
        acc.push({ id, label: `${cat} · ${name}（#${id}）` })
      }
      if (rec.length < size) break
      page += 1
    }
    acc.sort((a, b) => a.label.localeCompare(b.label, 'zh-CN'))
    poiOptions.value = acc
  } finally {
    poiLoading.value = false
  }
}

async function onVenuePoiChange(id: number | null | undefined) {
  if (id == null || id <= 0) return
  try {
    const p = await poiApi.poiDetail(id)
    if (p?.name) form.venueName = p.name
  } catch {
    /* 忽略拉取失败，仍保留手输场地名 */
  }
}

async function load() {
  await loadPoiOptions()
  if (isNew.value) {
    Object.assign(form, {
      title: '',
      tag: '',
      coverImage: '',
      venueName: '',
      venuePoiId: undefined,
      eventDate: undefined,
      cycleWeekday: 6,
      startAt: undefined,
      endAt: undefined,
      description: '',
      feeHint: '',
      organizer: '',
      trafficTip: '',
      status: 1,
      sortWeight: 0,
    })
    startClock.value = '09:00:00'
    endClock.value = '17:00:00'
    return
  }
  loading.value = true
  try {
    const id = Number(route.params.id)
    const a = await api.activityDetail(id)
    Object.assign(form, a)
    if (form.cycleWeekday == null && form.eventDate) {
      const d = new Date(form.eventDate + 'T12:00:00')
      if (!Number.isNaN(d.getTime())) {
        form.cycleWeekday = jsWeekdayToIso(d)
      }
    }
    if (form.cycleWeekday == null) {
      form.cycleWeekday = 6
    }
    startClock.value = extractClock(form.startAt) || '09:00:00'
    endClock.value = extractClock(form.endAt) || '17:00:00'
  } finally {
    loading.value = false
  }
}

function applyTimesToForm() {
  form.startAt = composeAnchorDateTime(startClock.value || undefined)
  form.endAt = composeAnchorDateTime(endClock.value || undefined)
}

async function save() {
  if (!form.title?.trim()) {
    ElMessage.warning('请填写标题')
    return
  }
  if (form.venuePoiId == null || form.venuePoiId <= 0) {
    ElMessage.warning('请选择举办场地（POI）')
    return
  }
  if (form.cycleWeekday == null || form.cycleWeekday < 1 || form.cycleWeekday > 7) {
    ElMessage.warning('请选择举办星期')
    return
  }
  applyTimesToForm()
  form.eventDate = null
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
.w220 {
  width: 220px;
}
.w-full {
  width: 100%;
  max-width: 640px;
}
.field-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.45;
}
</style>
