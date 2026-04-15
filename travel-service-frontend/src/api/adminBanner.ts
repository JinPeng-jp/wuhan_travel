import http, { unwrap } from './http'
import type { ApiResult, Banner } from '@/types/admin'

export function bannerList() {
  return unwrap(http.get<ApiResult<Banner[]>>('/admin/banner/list'))
}

export function bannerDetail(id: number) {
  return unwrap(http.get<ApiResult<Banner>>(`/admin/banner/${id}`))
}

export function bannerCreate(body: Pick<Banner, 'linkType' | 'linkId'> & Partial<Pick<Banner, 'imageUrl'>>) {
  return unwrap(http.post<ApiResult<Banner>>('/admin/banner', body))
}

export function bannerUploadImage(id: number, file: File) {
  const fd = new FormData()
  fd.append('file', file)
  return unwrap(
    http.post<ApiResult<Banner>>(`/admin/banner/${id}/image`, fd, {
      timeout: 120000,
    }),
  )
}

export function bannerUpdate(id: number, body: Banner) {
  return unwrap(http.put<ApiResult<Banner>>(`/admin/banner/${id}`, body))
}

export function bannerDelete(id: number) {
  return unwrap(http.delete<ApiResult<string>>(`/admin/banner/${id}`))
}
