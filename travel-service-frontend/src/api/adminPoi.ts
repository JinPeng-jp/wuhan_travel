import http, { unwrap } from './http'
import type { ApiResult, PageResult, PoiSpot, ScenicActionUser } from '@/types/admin'

export function poiPage(params: {
  /** 按标签筛选；不传则全部地点 */
  tagCode?: string
  page: number
  size: number
  keyword?: string
  status?: number | null
  isHot?: number | null
}) {
  return unwrap(http.get<ApiResult<PageResult<PoiSpot>>>('/admin/poi/page', { params }))
}

export function poiDetail(id: number) {
  return unwrap(http.get<ApiResult<PoiSpot>>(`/admin/poi/${id}`))
}

export function poiCreate(body: PoiSpot) {
  return unwrap(http.post<ApiResult<PoiSpot>>('/admin/poi', body))
}

export function poiUpdate(id: number, body: PoiSpot) {
  return unwrap(http.put<ApiResult<PoiSpot>>(`/admin/poi/${id}`, body))
}

export function poiPatchStatus(id: number, status: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/poi/${id}/status`, { status }))
}

export function poiPatchHot(id: number, isHot: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/poi/${id}/hot`, { isHot }))
}

export function poiDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/poi/${id}`))
}

export function poiUploadImage(id: number, slot: 1 | 2, file: File) {
  const fd = new FormData()
  fd.append('file', file)
  return unwrap(
    http.post<ApiResult<PoiSpot>>(`/admin/poi/${id}/image`, fd, {
      params: { slot },
      timeout: 120000,
    }),
  )
}

export function poiFavoriteUsersPage(id: number, page: number, size: number) {
  return unwrap(
    http.get<ApiResult<PageResult<ScenicActionUser>>>(`/admin/poi/${id}/favorites/users`, { params: { page, size } }),
  )
}

export function poiCheckinUsersPage(id: number, page: number, size: number) {
  return unwrap(
    http.get<ApiResult<PageResult<ScenicActionUser>>>(`/admin/poi/${id}/checkins/users`, { params: { page, size } }),
  )
}
