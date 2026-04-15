import http, { unwrap } from './http'
import type { ApiResult, Feedback, PageResult } from '@/types/admin'

export function feedbackPage(params: {
  page: number
  size: number
  status?: number | null
  keyword?: string
  startTime?: string
  endTime?: string
}) {
  return unwrap(http.get<ApiResult<PageResult<Feedback>>>('/admin/feedback/page', { params }))
}

export function feedbackPatch(
  id: number,
  body: { status?: number; handleRemark?: string; adminReply?: string },
) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/feedback/${id}`, body))
}
