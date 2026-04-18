/** 与首页「玩转武汉」品类顺序、文案一致，并增加「精选攻略」分区 */

const SECTION_ORDER = [
  'STRATEGY',
  'SCENIC',
  'HOTEL',
  'LIBRARY',
  'FOOD',
  'SHOP',
  'MUSEUM',
  'PARK',
  'SHOW',
] as const;

const SECTION_META: Record<string, { label: string; accent: string }> = {
  STRATEGY: { label: '精选攻略', accent: '#0f766e' },
  SCENIC: { label: '特色景点', accent: '#10b981' },
  HOTEL: { label: '酒店民宿', accent: '#6366f1' },
  LIBRARY: { label: '城市书房', accent: '#d97706' },
  FOOD: { label: '特色美食', accent: '#dc2626' },
  SHOP: { label: '购物休闲', accent: '#db2777' },
  MUSEUM: { label: '文博场馆', accent: '#7c3aed' },
  PARK: { label: '公园绿地', accent: '#16a34a' },
  SHOW: { label: '文艺演出', accent: '#0891b2' },
};

export type MyListSection = {
  key: string;
  label: string;
  accent: string;
  items: any[];
};

function categoryCodeOf(row: any): string {
  return String(row.poiCategoryCode || row.poi_category_code || '').trim();
}

function sectionKeyForRow(row: any, listType: string): string {
  if (listType === 'comment' && row.strategyId) {
    return 'STRATEGY';
  }
  const code = categoryCodeOf(row);
  if (code) return code;
  return 'SCENIC';
}

function sortIndex(key: string, categoryOrder: string[]): number {
  if (key === 'STRATEGY') return -1;
  const custom = categoryOrder.indexOf(key);
  if (custom >= 0) return custom;
  const i = (SECTION_ORDER as readonly string[]).indexOf(key);
  return i === -1 ? 500 + key.charCodeAt(0) : 100 + i;
}

/**
 * @param categoryOrder 后台启用标签的 code 顺序（不含 STRATEGY）；不传则沿用内置顺序
 */
export function buildMyListSections(rows: any[], listType: string, categoryOrder?: string[]): MyListSection[] {
  const order =
    categoryOrder && categoryOrder.length
      ? categoryOrder.map((c) => String(c).toUpperCase())
      : (SECTION_ORDER as readonly string[]).filter((k) => k !== 'STRATEGY');
  const buckets = new Map<string, any[]>();
  for (const row of rows || []) {
    const key = sectionKeyForRow(row, listType);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(row);
  }
  const keys = Array.from(buckets.keys()).sort((a, b) => {
    const da = sortIndex(a, order);
    const db = sortIndex(b, order);
    if (da !== db) return da - db;
    return a.localeCompare(b);
  });
  return keys.map((key) => {
    const items = buckets.get(key)!;
    const meta = SECTION_META[key];
    const first = items[0];
    const fallbackName = String(
      first?.poiCategoryName || first?.poi_category_name || key
    ).trim();
    return {
      key,
      label: meta?.label || fallbackName || '其他',
      accent: meta?.accent || '#64748b',
      items,
    };
  });
}
