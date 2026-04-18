import api from '../../services/api';
import { distanceTextForPoi } from '../../utils/geo';
import { buildPoiImageUrls } from '../../utils/poiMedia';

const TITLE_MAP: Record<string, string> = {
  HOTEL: '酒店民宿',
  LIBRARY: '城市书房',
  FOOD: '特色美食',
  SHOP: '购物休闲',
  MUSEUM: '文博场馆',
  PARK: '公园绿地',
  SHOW: '文艺演出',
};

function descFrom(p: any): string {
  const t = p.shortIntro || p.short_intro || p.description || '';
  if (!t) return '欢迎了解详情。';
  return t.length > 80 ? t.slice(0, 80) + '…' : t;
}

function metaLine(p: any): string {
  const bits: string[] = [];
  if (p.hotelStarRating != null && p.hotelStarRating > 0) {
    bits.push(`${p.hotelStarRating}星`);
  }
  if (p.hotelChainBrand) bits.push(String(p.hotelChainBrand));
  if (p.foodCuisineTags) bits.push(String(p.foodCuisineTags));
  if (p.foodPerCapitaHint) bits.push(`人均 ${p.foodPerCapitaHint}`);
  if (p.libraryOpenHoursSummary) bits.push(String(p.libraryOpenHoursSummary));
  return bits.slice(0, 3).join(' · ');
}

function priceText(p: any): string {
  const pl = (p.priceLabel || p.price_label || '').trim();
  if (pl) return pl;
  const pa = p.priceAmount ?? p.price_amount;
  if (pa != null && pa !== '') return `¥${pa}`;
  return '';
}

/** 顶部轮播：取列表前若干条的首图，去重 */
function buildHeroImages(rows: any[], max = 8): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const row of rows || []) {
    const u = (row.listImages && row.listImages[0]) || row.coverImage || '';
    if (u && !seen.has(u)) {
      seen.add(u);
      out.push(u);
    }
    if (out.length >= max) break;
  }
  return out;
}

Page({
  data: {
    code: '',
    navTitle: '分类',
    navSubtitle: '发现精彩 · 探索武汉',
    heroImages: [] as string[],
    heroSwiperMulti: false,
    items: [] as any[],
    loaded: false,
  },

  async onLoad(q: Record<string, string>) {
    const raw = (q.code || '').trim().toUpperCase();
    let navTitle = TITLE_MAP[raw] || '分类';
    try {
      const cats = await api.getPoiCategories();
      if (Array.isArray(cats)) {
        const row = cats.find((c: any) => String(c.code || '').toUpperCase() === raw);
        if (row && (row.name || row.Name)) {
          navTitle = String(row.name || row.Name).trim();
        }
      }
    } catch {
      /* 使用 TITLE_MAP */
    }
    this.setData({
      code: raw,
      navTitle,
      navSubtitle: raw ? `玩转武汉 · ${navTitle}` : '玩转武汉',
    });
    this.loadList();
  },

  async loadList() {
    const code = this.data.code;
    if (!code) {
      this.setData({ loaded: true });
      return;
    }
    try {
      const raw = await api.getPoiList(code);
      const list = (raw || []).map((p: any) => {
        const imgs = buildPoiImageUrls(p);
        const listImages = imgs.length ? imgs : p.coverImage ? [p.coverImage] : [];
        const coverImage = p.coverImage || p.cover_image || '';
        const thumbImage = listImages[0] || coverImage || '';
        return {
          ...p,
          coverImage,
          listImages,
          thumbImage,
          descText: descFrom(p),
          metaLine: metaLine(p),
          priceText: priceText(p),
          distText: '',
        };
      });
      const heroImages = buildHeroImages(list);
      const heroSwiperMulti = heroImages.length > 1;
      this.setData({ items: list, heroImages, heroSwiperMulti, loaded: true });
      this.applyDistances();
    } catch (e) {
      console.error(e);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ loaded: true });
    }
  },

  applyDistances() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success: (res) => {
        const items = (this.data.items || []).map((item: any) => ({
          ...item,
          distText: distanceTextForPoi(res.latitude, res.longitude, item.latitude, item.longitude),
        }));
        this.setData({ items });
      },
      fail: () => {},
    });
  },

  onItemTap(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/poi-detail/poi-detail?id=${id}` });
  },
});
