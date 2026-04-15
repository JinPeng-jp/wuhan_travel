import http, { unwrap } from './http'
import type { ApiResult, Comment, PageResult } from '@/types/admin'

export function commentPage(params: {
  page: number
  size: number
  scenicId?: number | null
  userId?: number | null
  keyword?: string
  status?: number | null
  startTime?: string
  endTime?: string
}) {
  return unwrap(http.get<ApiResult<PageResult<Comment>>>('/admin/comment/page', { params }))
}

export function commentDetail(id: number) {
  return unwrap(http.get<ApiResult<Comment>>(`/admin/comment/${id}`))
}

export function commentReply(id: number, content: string) {
  return unwrap(http.post<ApiResult<string>>(`/admin/comment/${id}/reply`, { content }))
}

export function commentDeleteReply(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/comment/${id}/reply`))
}

export function commentPatchStatus(id: number, status: number, hiddenReason?: string) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/comment/${id}/status`, { status, hiddenReason }))
}

export function commentSoftDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/comment/${id}`))
}
