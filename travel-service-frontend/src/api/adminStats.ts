import http, { unwrap } from './http'
import type {
  ApiResult,
  PageResult,
  ScenicHeatDashboard,
  ScenicStatRow,
  StatAppCommentRow,
  StatFavLikeRow,
  StatPageViewRow,
  StatPoiCheckinRow,
} from '@/types/admin'

export function statsScenicHeat() {
  return unwrap(http.get<ApiResult<ScenicStatRow[]>>('/admin/stats/scenic-heat'))
}

export function statsScenicHeatDashboard() {
  return unwrap(http.get<ApiResult<ScenicHeatDashboard>>('/admin/stats/scenic-heat/dashboard'))
}

export function statsMiniPageViewsDetail(page = 1, size = 20) {
  return unwrap(
    http.get<ApiResult<PageResult<StatPageViewRow>>>(
      `/admin/stats/mini/detail/page-views?page=${page}&size=${size}`,
    ),
  )
}

export function statsMiniFavLikesDetail(page = 1, size = 20) {
  return unwrap(
    http.get<ApiResult<PageResult<StatFavLikeRow>>>(
      `/admin/stats/mini/detail/fav-likes?page=${page}&size=${size}`,
    ),
  )
}

export function statsMiniPoiCheckinsDetail(page = 1, size = 20) {
  return unwrap(
    http.get<ApiResult<PageResult<StatPoiCheckinRow>>>(
      `/admin/stats/mini/detail/poi-checkins?page=${page}&size=${size}`,
    ),
  )
}

export function statsMiniAppCommentsDetail(page = 1, size = 20) {
  return unwrap(
    http.get<ApiResult<PageResult<StatAppCommentRow>>>(
      `/admin/stats/mini/detail/app-comments?page=${page}&size=${size}`,
    ),
  )
}
