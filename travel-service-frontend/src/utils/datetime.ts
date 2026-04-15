/**
 * 管理端统一时间：YYYY-MM-DD  HH:mm（日期与时间之间两个空格，不显示秒）
 * 示例：2026-04-13  14:30
 */
export function formatCnDateTime(v: unknown): string {
  if (v == null || v === '') return '—'
  if (Array.isArray(v) && v.length >= 3) {
    const n = v.map((x) => Number(x))
    const [y, mo, d, h = 0, mi = 0] = n
    if (!y || Number.isNaN(y)) return '—'
    return `${y}-${pad2(mo)}-${pad2(d)}  ${pad2(h)}:${pad2(mi)}`
  }
  const d = v instanceof Date ? v : new Date(v as string | number)
  if (Number.isNaN(d.getTime())) return typeof v === 'string' ? v : '—'
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}  ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}
