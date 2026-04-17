import http, { unwrap } from './http'
import type { ApiResult, PoiCategory } from '@/types/admin'

export function poiCategoryList() {
  return unwrap(http.get<ApiResult<PoiCategory[]>>('/admin/poi-category/list'))
}

export function poiCategoryDetail(code: string) {
  return unwrap(http.get<ApiResult<PoiCategory>>(`/admin/poi-category/${code}`))
}

export function poiCategoryUpdate(code: string, body: Partial<PoiCategory>) {
  return unwrap(http.put<ApiResult<string>>(`/admin/poi-category/${code}`, body))
}

export function poiCategoryCreate(body: PoiCategory) {
  return unwrap(http.post<ApiResult<PoiCategory>>('/admin/poi-category', body))
}
