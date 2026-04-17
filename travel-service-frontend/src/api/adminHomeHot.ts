import http, { unwrap } from './http'
import type { ApiResult, HomeHotPoi } from '@/types/admin'

export function homeHotList() {
  return unwrap(http.get<ApiResult<HomeHotPoi[]>>('/admin/home-hot-poi/list'))
}

export function homeHotCreate(body: HomeHotPoi) {
  return unwrap(http.post<ApiResult<HomeHotPoi>>('/admin/home-hot-poi', body))
}

export function homeHotUpdate(id: number, body: HomeHotPoi) {
  return unwrap(http.put<ApiResult<HomeHotPoi>>(`/admin/home-hot-poi/${id}`, body))
}

export function homeHotPatchStatus(id: number, status: number) {
  return unwrap(http.patch<ApiResult<string>>(`/admin/home-hot-poi/${id}/status`, { status }))
}

export function homeHotDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/home-hot-poi/${id}`))
}

export function homeHotReorder(orderedIds: number[]) {
  return unwrap(http.put<ApiResult<string>>('/admin/home-hot-poi/reorder', { orderedIds }))
}
