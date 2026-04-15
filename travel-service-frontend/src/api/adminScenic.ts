import http, { unwrap } from './http'
import type { ApiResult, PageResult, ScenicActionUser, ScenicSpot } from '@/types/admin'

export function scenicPage(params: {
  page: number
  size: number
  keyword?: string
  isHot?: number | null
  status?: number | null
}) {
  return unwrap(http.get<ApiResult<PageResult<ScenicSpot>>>('/admin/scenic/page', { params }))
}

export function scenicDetail(id: number) {
  return unwrap(http.get<ApiResult<ScenicSpot>>(`/admin/scenic/${id}`))
}

export function scenicFavoriteUsersPage(id: number, page: number, size: number) {
  return unwrap(
    http.get<ApiResult<PageResult<ScenicActionUser>>>(`/admin/scenic/${id}/favorites/users`, {
      params: { page, size },
    }),
  )
}

export function scenicCheckinUsersPage(id: number, page: number, size: number) {
  return unwrap(
    http.get<ApiResult<PageResult<ScenicActionUser>>>(`/admin/scenic/${id}/checkins/users`, {
      params: { page, size },
    }),
  )
}

export function scenicCreate(body: ScenicSpot) {
  return unwrap(http.post<ApiResult<ScenicSpot>>('/admin/scenic', body))
}

export function scenicUpdate(id: number, body: ScenicSpot) {
  return unwrap(http.put<ApiResult<ScenicSpot>>(`/admin/scenic/${id}`, body))
}

/** slot: 1 列表封面，2 第二张图；OSS 路径 figure/scenic_{id}_{slot}.* */
export function scenicUploadImage(id: number, slot: 1 | 2, file: File) {
  const fd = new FormData()
  fd.append('file', file)
  return unwrap(
    http.post<ApiResult<ScenicSpot>>(`/admin/scenic/${id}/image`, fd, {
      params: { slot },
      timeout: 120000,
    }),
  )
}

export function scenicPatchStatus(id: number, status: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/scenic/${id}/status`, { status }))
}

export function scenicPatchHot(id: number, isHot: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/scenic/${id}/hot`, { isHot }))
}

export function scenicDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/scenic/${id}`))
}
