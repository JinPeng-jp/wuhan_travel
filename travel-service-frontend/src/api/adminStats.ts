import http, { unwrap } from './http'
import type { ApiResult, ScenicStatRow } from '@/types/admin'

export function statsScenicHeat() {
  return unwrap(http.get<ApiResult<ScenicStatRow[]>>('/admin/stats/scenic-heat'))
}
