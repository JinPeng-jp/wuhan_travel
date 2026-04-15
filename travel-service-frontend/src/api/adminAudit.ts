import http, { unwrap } from './http'
import type { AdminAuditLog, ApiResult, PageResult } from './types'

export function auditPage(params: {
  page: number
  size: number
  adminUserId?: number | null
  resourceType?: string
  action?: string
  startTime?: string
  endTime?: string
}) {
  return unwrap(http.get<ApiResult<PageResult<AdminAuditLog>>>('/admin/audit/page', { params }))
}
