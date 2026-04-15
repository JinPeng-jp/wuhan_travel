import type { AdminAuditLog } from '@/types/admin'

/** 管理员展示名：优先 adminDisplayName，兼容 snake_case；空串视为未设置 */
export function auditAdminDisplayName(row: AdminAuditLog): string {
  const v = row.adminDisplayName ?? row.admin_display_name
  if (v == null) return ''
  const s = String(v).trim()
  return s
}

/** 管理端操作审计：动作码 → 中文说明（未知码回退为原字符串） */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  FEEDBACK_PATCH: '反馈处理',
  USER_STATUS: '用户状态变更',
  COMMENT_REPLY_CREATE: '评论官方回复',
  COMMENT_REPLY_UPDATE: '评论官方回复更新',
  COMMENT_REPLY_DELETE: '评论官方回复删除',
  COMMENT_STATUS: '评论展示状态',
  COMMENT_SOFT_DELETE: '评论删除',
  BANNER_CREATE: '轮播图新增',
  BANNER_UPDATE: '轮播图编辑',
  BANNER_DELETE: '轮播图删除',
  BANNER_IMAGE_UPLOAD: '轮播图上传',
  SCENIC_CREATE: '景点新增',
  SCENIC_UPDATE: '景点编辑',
  SCENIC_STATUS: '景点上下架',
  SCENIC_HOT: '景点热门标记',
  SCENIC_IMAGE_UPLOAD: '景点图片上传',
  SCENIC_DELETE: '景点删除',
}

export const AUDIT_RESOURCE_LABELS: Record<string, string> = {
  feedback: '投诉反馈',
  user: '用户',
  comment: '评论',
  banner: '轮播图',
  scenic: '景点',
}

export function auditActionLabel(code: string): string {
  return AUDIT_ACTION_LABELS[code] ?? code
}

export function auditResourceLabel(type: string | null | undefined): string {
  if (!type) return '—'
  return AUDIT_RESOURCE_LABELS[type] ?? type
}

/**
 * 说明「资源 ID」含义：各业务表主键，便于在对应模块中打开同一条记录。
 */
export function auditResourceRefLine(type: string | null | undefined, id: number | null | undefined): string {
  if (id == null || id === undefined) {
    if (!type) return '—'
    return `${auditResourceLabel(type)}（无编号）`
  }
  const label = type ? auditResourceLabel(type) : '未标注类型'
  return `${label} · 编号 ${id}`
}

export function auditActionTagType(action: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  if (action.startsWith('FEEDBACK')) return 'primary'
  if (action.startsWith('COMMENT')) return 'success'
  if (action.startsWith('USER')) return 'warning'
  if (action.startsWith('BANNER')) return 'info'
  if (action.startsWith('SCENIC')) return 'danger'
  return 'info'
}

export function auditResourceTagType(type: string | null | undefined): 'primary' | 'success' | 'warning' | 'danger' | 'info' {
  switch (type) {
    case 'feedback':
      return 'primary'
    case 'comment':
      return 'success'
    case 'user':
      return 'warning'
    case 'banner':
      return 'info'
    case 'scenic':
      return 'danger'
    default:
      return 'info'
  }
}

export function formatAuditDetailJson(raw: string | null | undefined): string {
  if (!raw || !String(raw).trim()) return '（无）'
  try {
    const o = JSON.parse(raw) as unknown
    return JSON.stringify(o, null, 2)
  } catch {
    return String(raw)
  }
}

export function isAuditDetailEmpty(raw: string | null | undefined): boolean {
  if (!raw || !String(raw).trim()) return true
  try {
    const o = JSON.parse(raw) as Record<string, unknown>
    return typeof o === 'object' && o !== null && !Array.isArray(o) && Object.keys(o).length === 0
  } catch {
    return false
  }
}
