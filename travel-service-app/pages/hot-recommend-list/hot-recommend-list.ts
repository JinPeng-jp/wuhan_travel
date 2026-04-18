import api from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import { poiCategoryNameByCode } from '../../utils/poiCategoryUi';
import { splitStrategyMasonry } from '../../utils/strategyMasonry';

const CATEGORY_ORDER = ['SCENIC', 'MUSEUM', 'PARK', 'FOOD', 'HOTEL', 'LIBRARY', 'SHOP', 'SHOW'];

function mapHotCard(r: Record<string, unknown>) {
  const poiId = Number(r.poiId ?? r.poi_id) || 0;
  const title = String(r.name ?? '').trim();
  const cover = resolveMediaUrl(String(r.coverImage ?? r.cover_image ?? '').trim());
  const slot = String(r.slotTag ?? r.slot_tag ?? '').trim();
  const catName = String(r.categoryName ?? r.category_name ?? '').trim();
  const catCode = String(r.categoryCode ?? r.category_code ?? '')
    .trim()
    .toUpperCase();
  const badgeText = slot || catName || poiCategoryNameByCode(catCode) || '推荐';
  const categoryLabel = catName || poiCategoryNameByCode(catCode) || '玩转武汉';
  const raRaw = r.ratingAvg ?? r.rating_avg;
  const ra = raRaw != null ? Number(raRaw) : NaN;
  const ratingShort = Number.isFinite(ra) && ra > 0 ? ra.toFixed(1) : '—';
  return {
    id: poiId,
    title,
    cover,
    badgeText,
    categoryLabel,
    /** 后台返回的分类中文名（可能为空，筛选条需再兜底） */
    categoryName: catName,
    categoryCode: catCode,
    ratingShort,
  };
}

function buildChips(cards: Array<{ categoryCode?: string; categoryName?: string }>) {
  const map = new Map<string, string>();
  for (const c of cards) {
    const k = (c.categoryCode || '').trim().toUpperCase();
    if (!k) continue;
    const fromApi = (c.categoryName || '').trim();
    const lab = fromApi || poiCategoryNameByCode(k) || k;
    if (!map.has(k)) map.set(k, lab);
  }
  const keys = Array.from(map.keys()).sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    const va = ia === -1 ? 999 : ia;
    const vb = ib === -1 ? 999 : ib;
    if (va !== vb) return va - vb;
    return a.localeCompare(b);
  });
  return [{ key: '', label: '全部' }, ...keys.map((k) => ({ key: k, label: map.get(k)! }))];
}

Page({
  data: {
    filterCode: '' as string,
    tagChips: [{ key: '', label: '全部' }] as Array<{ key: string; label: string }>,
    hotLeft: [] as any[],
    hotRight: [] as any[],
    loading: true,
    totalCount: 0,
  },

  _allCards: [] as any[],

  onLoad() {
    this.reload();
  },

  async onPullDownRefresh() {
    await this.reload();
    wx.stopPullDownRefresh();
  },

  applyMasonry() {
    const code = (this.data.filterCode || '').toUpperCase();
    const all = this._allCards || [];
    const filtered = !code ? all : all.filter((c) => (c.categoryCode || '').toUpperCase() === code);
    const { left, right } = splitStrategyMasonry(filtered);
    this.setData({
      hotLeft: left,
      hotRight: right,
      totalCount: filtered.length,
    });
  },

  async reload() {
    this.setData({ loading: true });
    try {
      const raw = (await api.getHomeHotRecommend()) as Record<string, unknown>[] | null;
      const cards = (raw || []).map((r) => mapHotCard(r));
      this._allCards = cards;
      const tagChips = buildChips(cards);
      this.setData({ tagChips, filterCode: '' });
      this.applyMasonry();
    } catch (e) {
      console.error(e);
      this._allCards = [];
      this.setData({
        tagChips: [{ key: '', label: '全部' }],
        hotLeft: [],
        hotRight: [],
        totalCount: 0,
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onChipTap(e: any) {
    const key = e?.currentTarget?.dataset?.key;
    const next = key !== undefined && key !== null ? String(key) : '';
    if (next === this.data.filterCode) return;
    this.setData({ filterCode: next });
    this.applyMasonry();
  },

  onCardTap(e: any) {
    const raw = e?.currentTarget?.dataset?.id;
    const id = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(id) || id <= 0) return;
    wx.navigateTo({ url: `/pages/poi-detail/poi-detail?id=${id}` });
  },
});
