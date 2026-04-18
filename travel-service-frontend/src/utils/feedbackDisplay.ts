import type { Feedback } from '@/types/admin'

/** 与投诉反馈列表「进度」列一致 */
export function flowLabel(row: Feedback): string {
  const s = row.status
  if (s === 0) {
    const hasReply = !!(row.adminReply && String(row.adminReply).trim())
    if (hasReply && row.userUnsatisfiedAt) return '待处理·不满意退回'
    return '待处理'
  }
  if (s === 1) return '待用户确认'
  if (s === 2) {
    return row.userSatisfied === 1 ? '已结束·用户满意' : '已结束'
  }
  return '—'
}

export function flowTagType(row: Feedback): 'success' | 'warning' | 'info' | 'danger' {
  const s = row.status
  if (s === 0) {
    const hasReply = !!(row.adminReply && String(row.adminReply).trim())
    if (hasReply && row.userUnsatisfiedAt) return 'danger'
    return 'info'
  }
  if (s === 1) return 'warning'
  if (s === 2) return row.userSatisfied === 1 ? 'success' : 'info'
  return 'info'
}

export function unsatisfiedNoteDisplay(row: Feedback): string {
  if (!row.userUnsatisfiedAt) return '—'
  const n = row.userUnsatisfiedNote
  if (n && String(n).trim()) return String(n).trim()
  return '（用户未填写补充说明）'
}

/** 是：用户已确认满意结案；否：曾点击不满意，或已结束但未由用户确认满意；—：尚未表态 */
export function userSatisfiedLabel(row: Feedback): '是' | '否' | '—' {
  if (row.status === 2 && row.userSatisfied === 1) return '是'
  if (row.userUnsatisfiedAt != null) return '否'
  if (row.status === 2 && row.userSatisfied !== 1) return '否'
  return '—'
}

export function userSatisfiedTagType(row: Feedback): 'success' | 'danger' | 'info' {
  const v = userSatisfiedLabel(row)
  if (v === '是') return 'success'
  if (v === '否') return 'danger'
  return 'info'
}
