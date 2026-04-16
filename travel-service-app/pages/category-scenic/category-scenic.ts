import api from '../../services/api';
import { buildScenicDetailImageUrls, normalizeHotScenicCover } from '../../utils/scenicMedia';
import { distanceTextForPoi } from '../../utils/geo';

function descFrom(s: any): string {
  const t = s.shortIntro || s.short_intro || s.description || '';
  if (!t) return '欢迎前来游览体验。';
  return t.length > 80 ? t.slice(0, 80) + '…' : t;
}

function buildHeroImages(rows: any[], max = 8): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const row of rows || []) {
    const imgs = row.listImages || [];
    const u = imgs[0] || row.coverImage || '';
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
    heroImages: [] as string[],
    heroSwiperMulti: false,
    scenics: [] as any[],
    loaded: false,
  },

  onLoad() {
    this.loadList();
  },

  async loadList() {
    try {
      const raw = await api.getHotScenics();
      const list = (raw || []).map((s: any) => {
        const coverImage = normalizeHotScenicCover(s);
        const listImages = buildScenicDetailImageUrls(s);
        const imgs = listImages.length ? listImages : coverImage ? [coverImage] : [];
        const thumbImage = imgs[0] || coverImage || '';
        const priceText =
          (s.priceLabel || s.price_label || '').trim() ||
          (s.priceAmount != null || s.price_amount != null
            ? `¥${s.priceAmount ?? s.price_amount}/人`
            : '');
        return {
          ...s,
          coverImage,
          listImages: imgs,
          thumbImage,
          descText: descFrom(s),
          priceText,
          distText: '',
        };
      });
      const heroImages = buildHeroImages(list);
      const heroSwiperMulti = heroImages.length > 1;
      this.setData({ scenics: list, heroImages, heroSwiperMulti, loaded: true });
      this.applyDistancesToList();
    } catch (e) {
      console.error(e);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ loaded: true });
    }
  },

  applyDistancesToList() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success: (res) => {
        const scenics = (this.data.scenics || []).map((item: any) => ({
          ...item,
          distText: distanceTextForPoi(res.latitude, res.longitude, item.latitude, item.longitude),
        }));
        this.setData({ scenics });
      },
      fail: () => {},
    });
  },

  onItemTap(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/scenic-detail/scenic-detail?id=${id}` });
  },
});
