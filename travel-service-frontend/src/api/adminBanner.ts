import http, { unwrap } from './http'
import type { ApiResult, Banner } from './types'

export function bannerList() {
  return unwrap(http.get<ApiResult<Banner[]>>('/admin/banner/list'))
}

export function bannerDetail(id: number) {
  return unwrap(http.get<ApiResult<Banner>>(`/admin/banner/${id}`))
}

export function bannerCreate(body: Banner) {
  return unwrap(http.post<ApiResult<Banner>>('/admin/banner', body))
}

export function bannerUpdate(id: number, body: Banner) {
  return unwrap(http.put<ApiResult<Banner>>(`/admin/banner/${id}`, body))
}

export function bannerDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/banner/${id}`))
}
