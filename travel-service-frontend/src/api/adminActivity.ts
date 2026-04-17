import http, { unwrap } from './http'
import type { Activity, ApiResult, PageResult } from '@/types/admin'

export function activityPage(params: {
  page: number
  size: number
  keyword?: string
  status?: number | null
  eventDateFrom?: string
  eventDateTo?: string
}) {
  return unwrap(http.get<ApiResult<PageResult<Activity>>>('/admin/activity/page', { params }))
}

export function activityDetail(id: number) {
  return unwrap(http.get<ApiResult<Activity>>(`/admin/activity/${id}`))
}

export function activityCreate(body: Activity) {
  return unwrap(http.post<ApiResult<Activity>>('/admin/activity', body))
}

export function activityUpdate(id: number, body: Activity) {
  return unwrap(http.put<ApiResult<Activity>>(`/admin/activity/${id}`, body))
}

export function activityPatchStatus(id: number, status: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/activity/${id}/status`, { status }))
}
