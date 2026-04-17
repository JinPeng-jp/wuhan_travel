import http, { unwrap } from './http'
import type { ApiResult, Comment, PageResult } from '@/types/admin'

export type CommentNestedHost =
  | { kind: 'scenic'; scenicId: number }
  | { kind: 'poi'; poiId: number }
  | { kind: 'strategy'; strategyId: number }

function nestedCommentsBase(h: CommentNestedHost): string {
  switch (h.kind) {
    case 'scenic':
      return `/admin/scenic/${h.scenicId}/comments`
    case 'poi':
      return `/admin/poi/${h.poiId}/comments`
    case 'strategy':
      return `/admin/strategy/${h.strategyId}/comments`
  }
}

export function commentPage(params: {
  page: number
  size: number
  scenicId?: number | null
  poiId?: number | null
  strategyId?: number | null
  userId?: number | null
  keyword?: string
  status?: number | null
  startTime?: string
  endTime?: string
}) {
  return unwrap(http.get<ApiResult<PageResult<Comment>>>('/admin/comment/page', { params }))
}

export function commentNestedPage(
  host: CommentNestedHost,
  params: {
    page: number
    size: number
    userId?: number | null
    keyword?: string
    status?: number | null
    startTime?: string
    endTime?: string
  },
) {
  return unwrap(http.get<ApiResult<PageResult<Comment>>>(`${nestedCommentsBase(host)}/page`, { params }))
}

export function commentNestedDetail(host: CommentNestedHost, commentId: number) {
  return unwrap(http.get<ApiResult<Comment>>(`${nestedCommentsBase(host)}/${commentId}`))
}

export function commentDetail(id: number) {
  return unwrap(http.get<ApiResult<Comment>>(`/admin/comment/${id}`))
}

export function commentNestedReply(host: CommentNestedHost, commentId: number, content: string) {
  return unwrap(http.post<ApiResult<string>>(`${nestedCommentsBase(host)}/${commentId}/reply`, { content }))
}

export function commentReply(id: number, content: string) {
  return unwrap(http.post<ApiResult<string>>(`/admin/comment/${id}/reply`, { content }))
}

export function commentNestedDeleteReply(host: CommentNestedHost, commentId: number) {
  return unwrap(http.delete<ApiResult<string>>(`${nestedCommentsBase(host)}/${commentId}/reply`))
}

export function commentDeleteReply(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/comment/${id}/reply`))
}

export function commentNestedPatchStatus(
  host: CommentNestedHost,
  commentId: number,
  status: number,
  hiddenReason?: string,
) {
  return unwrap(
    http.patch<ApiResult<string>>(`${nestedCommentsBase(host)}/${commentId}/status`, { status, hiddenReason }),
  )
}

export function commentPatchStatus(id: number, status: number, hiddenReason?: string) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/comment/${id}/status`, { status, hiddenReason }))
}

export function commentNestedSoftDelete(host: CommentNestedHost, commentId: number) {
  return unwrap(http.delete<ApiResult<string>>(`${nestedCommentsBase(host)}/${commentId}`))
}

export function commentSoftDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/comment/${id}`))
}
