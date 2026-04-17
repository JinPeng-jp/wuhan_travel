import http, { unwrap } from './http'
import type { ApiResult, PageResult, Strategy } from '@/types/admin'

export function strategyPage(params: {
  page: number
  size: number
  keyword?: string
  tag?: string
  status?: number | null
}) {
  return unwrap(http.get<ApiResult<PageResult<Strategy>>>('/admin/strategy/page', { params }))
}

export function strategyDetail(id: number) {
  return unwrap(http.get<ApiResult<Strategy>>(`/admin/strategy/${id}`))
}

export function strategyCreate(body: Strategy) {
  return unwrap(http.post<ApiResult<Strategy>>('/admin/strategy', body))
}

export function strategyUpdate(id: number, body: Strategy) {
  return unwrap(http.put<ApiResult<Strategy>>(`/admin/strategy/${id}`, body))
}

export function strategyPatchStatus(id: number, status: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/strategy/${id}/status`, { status }))
}

export function strategyDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/strategy/${id}`))
}

export function strategyUploadCover(id: number, file: File) {
  const fd = new FormData()
  fd.append('file', file)
  return unwrap(http.post<ApiResult<Strategy>>(`/admin/strategy/${id}/cover`, fd, { timeout: 120000 }))
}
