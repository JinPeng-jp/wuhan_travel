import http, { unwrap } from './http'

import type {

  AdminUserDetail,

  AdminUserRow,

  ApiResult,

  Checkin,

  Comment,

  Favorite,

  Feedback,

  PageResult,

} from '@/types/admin'



export function userPage(params: {

  page: number

  size: number

  keyword?: string

  openid?: string

  createTimeFrom?: string

  createTimeTo?: string

}) {

  return unwrap(http.get<ApiResult<PageResult<AdminUserRow>>>('/admin/user/page', { params }))

}



export function userDetail(id: number) {

  return unwrap(http.get<ApiResult<AdminUserDetail>>(`/admin/user/${id}`))

}



export function userPatchStatus(id: number, body: { status: number; banReason?: string; banUntil?: string | null }) {

  return unwrap(http.patch<ApiResult<string>>(`/admin/user/${id}/status`, body))

}



export function userComments(id: number, page: number, size: number) {

  return unwrap(

    http.get<ApiResult<PageResult<Comment>>>(`/admin/user/${id}/comments`, { params: { page, size } }),

  )

}



export function userFavorites(id: number, page: number, size: number) {

  return unwrap(

    http.get<ApiResult<PageResult<Favorite>>>(`/admin/user/${id}/favorites`, { params: { page, size } }),

  )

}



export function userCheckins(id: number, page: number, size: number) {

  return unwrap(

    http.get<ApiResult<PageResult<Checkin>>>(`/admin/user/${id}/checkins`, { params: { page, size } }),

  )

}



export function userFeedbacks(id: number, page: number, size: number) {

  return unwrap(

    http.get<ApiResult<PageResult<Feedback>>>(`/admin/user/${id}/feedbacks`, { params: { page, size } }),

  )

}

