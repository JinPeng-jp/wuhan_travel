/** 与后台 poi_category 同步：小程序首页顺序、地图图例顺序、展示名均来自接口；此处仅补充图标/色值等 UI 元数据 */

const MAP_PIN_BASE = '/assets/images/map-pins/';

export type MapLayerDef = { code: string; label: string; pin: string; tint: string; z: number };

/** 后台无数据或未请求成功时的默认标签（顺序与历史版本一致） */
export const FALLBACK_CATEGORY_ROWS: { code: string; name: string }[] = [
  { code: 'SCENIC', name: '特色景点' },
  { code: 'HOTEL', name: '酒店民宿' },
  { code: 'LIBRARY', name: '城市书房' },
  { code: 'FOOD', name: '特色美食' },
  { code: 'SHOP', name: '购物休闲' },
  { code: 'MUSEUM', name: '文博场馆' },
  { code: 'PARK', name: '公园绿地' },
  { code: 'SHOW', name: '文艺演出' },
];

/** 标签 code → 中文名（与玩转武汉默认标签一致；后台有 name 时仍优先用接口数据） */
export function poiCategoryNameByCode(code: string | undefined | null): string {
  const c = String(code ?? '')
    .trim()
    .toUpperCase();
  if (!c) return '';
  const row = FALLBACK_CATEGORY_ROWS.find((r) => String(r.code).toUpperCase() === c);
  return row?.name ?? '';
}

const MAP_PIN_FILES: Record<string, { file: string; tint: string }> = {
  SCENIC: { file: 'pin-scenic.png', tint: '#059669' },
  HOTEL: { file: 'pin-hotel.png', tint: '#4f46e5' },
  LIBRARY: { file: 'pin-library.png', tint: '#d97706' },
  FOOD: { file: 'pin-food.png', tint: '#dc2626' },
  SHOP: { file: 'pin-shop.png', tint: '#db2777' },
  MUSEUM: { file: 'pin-museum.png', tint: '#7c3aed' },
  PARK: { file: 'pin-park.png', tint: '#16a34a' },
  SHOW: { file: 'pin-show.png', tint: '#0891b2' },
};

const HOME_DECOR: Record<string, { emoji: string; bg: string }> = {
  SCENIC: { emoji: '📍', bg: 'linear-gradient(145deg,#10b981,#059669)' },
  HOTEL: { emoji: '🏨', bg: 'linear-gradient(145deg,#6366f1,#4f46e5)' },
  LIBRARY: { emoji: '📚', bg: 'linear-gradient(145deg,#f59e0b,#d97706)' },
  FOOD: { emoji: '☕', bg: 'linear-gradient(145deg,#ef4444,#dc2626)' },
  SHOP: { emoji: '🛍', bg: 'linear-gradient(145deg,#ec4899,#db2777)' },
  MUSEUM: { emoji: '🏛', bg: 'linear-gradient(145deg,#8b5cf6,#7c3aed)' },
  PARK: { emoji: '🌿', bg: 'linear-gradient(145deg,#22c55e,#16a34a)' },
  SHOW: { emoji: '🎵', bg: 'linear-gradient(145deg,#06b6d4,#0891b2)' },
};

/** 地图：热门景点固定首层，其余按后台返回顺序 */
export function buildMapLayerDefsFromCategories(cats: { code: string; name?: string | null }[]): MapLayerDef[] {
  const hot: MapLayerDef = {
    code: 'HOT',
    label: '热门景点',
    pin: `${MAP_PIN_BASE}pin-hot.png`,
    tint: '#e11d48',
    z: 92,
  };
  const src = cats && cats.length ? cats : FALLBACK_CATEGORY_ROWS;
  let z = 90;
  const rest: MapLayerDef[] = [];
  for (const c of src) {
    const code = String(c.code || '').toUpperCase();
    if (!code || code === 'HOT') continue;
    const m = MAP_PIN_FILES[code] || { file: 'pin-scenic.png', tint: '#64748b' };
    rest.push({
      code,
      label: (c.name && String(c.name).trim()) || code,
      pin: `${MAP_PIN_BASE}${m.file}`,
      tint: m.tint,
      z,
    });
    z -= 2;
    if (z < 50) z = 50;
  }
  return [hot, ...rest];
}

/** 首页「玩转武汉」横向入口：顺序与名称以后台为准 */
export function buildHomeCategorySlots(cats: { id?: number; code: string; name?: string | null }[]) {
  const src = cats && cats.length ? cats : FALLBACK_CATEGORY_ROWS.map((r, i) => ({ ...r, id: i + 1 }));
  return src.map((c, idx) => {
    const code = String(c.code || '').toUpperCase();
    const d = HOME_DECOR[code] || { emoji: '📌', bg: 'linear-gradient(145deg,#64748b,#475569)' };
    return {
      id: c.id ?? idx + 1,
      code,
      name: (c.name && String(c.name).trim()) || code,
      emoji: d.emoji,
      bg: d.bg,
    };
  });
}

/** 「我的」列表分区：品类排序（不含 STRATEGY） */
export function categoryCodesInDisplayOrder(cats: { code: string }[]): string[] {
  const src = cats && cats.length ? cats : FALLBACK_CATEGORY_ROWS;
  return src.map((c) => String(c.code || '').toUpperCase()).filter(Boolean);
}
