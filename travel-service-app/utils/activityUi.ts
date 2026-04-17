/** 活动日历展示用：日期解析与星期文案 */

const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

export function parseYmd(ymd: string | null | undefined): { y: number; m: number; d: number } | null {
  if (!ymd || typeof ymd !== 'string') return null;
  const p = ymd.trim().split('-');
  if (p.length !== 3) return null;
  const y = parseInt(p[0], 10);
  const m = parseInt(p[1], 10);
  const d = parseInt(p[2], 10);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  return { y, m, d };
}

export function weekLabelCn(ymd: string | null | undefined): string {
  const t = parseYmd(ymd);
  if (!t) return '';
  const dt = new Date(t.y, t.m - 1, t.d);
  return WEEK[dt.getDay()] || '';
}

export function monthTitleCn(y: number, m: number): string {
  return `${y}年${m}月`;
}

export function padMonthRange(y: number, m: number): { from: string; to: string } {
  const from = new Date(y, m - 1, 1);
  const to = new Date(y, m, 0);
  const f = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { from: f(from), to: f(to) };
}

export type ActivityGroup = { dateKey: string; weekLabel: string; dayNum: string; monthLine: string; items: any[] };

export function groupActivitiesByDate(items: any[]): ActivityGroup[] {
  const map = new Map<string, any[]>();
  for (const it of items || []) {
    const key = it.eventDate || '';
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(it);
  }
  const keys = Array.from(map.keys()).sort();
  return keys.map((dateKey) => {
    const t = parseYmd(dateKey);
    const weekLabel = weekLabelCn(dateKey);
    const dayNum = t ? String(t.d) : '';
    const monthLine = t ? `${t.m}月` : '';
    return { dateKey, weekLabel, dayNum, monthLine, items: map.get(dateKey)! };
  });
}
