import api from '../../services/api';
import { weekLabelCn } from '../../utils/activityUi';
import { resolveMediaUrl } from '../../utils/media';
import { splitStrategyMasonry } from '../../utils/strategyMasonry';
import { buildScenicDetailImageUrls, normalizeHotScenicCover } from '../../utils/scenicMedia';
import { distanceTextForPoi } from '../../utils/geo';

const HOT_TAGS = ['必游', '娱乐', '文艺', '热门', '经典'];

function buildHotRecommendItem(s: any, index: number, userLat?: number, userLng?: number) {
  const coverImage = normalizeHotScenicCover(s);
  const imgs = buildScenicDetailImageUrls(s);
  const hotImages = imgs.length ? imgs : coverImage ? [coverImage] : [];
  const hotCoverImage = hotImages[0] || coverImage || '';
  const fav = Number(s.favoriteCount) || 0;
  const rating = Math.min(5, 4.2 + (fav % 8) / 10 + (Number(s.id) % 3) * 0.1);
  const dist =
    userLat != null && userLng != null
      ? distanceTextForPoi(userLat, userLng, s.latitude, s.longitude)
      : '';
  return {
    ...s,
    coverImage,
    hotImages,
    hotCoverImage,
    tag: s.isHot ? HOT_TAGS[index % HOT_TAGS.length] : HOT_TAGS[(index + 2) % HOT_TAGS.length],
    ratingText: rating.toFixed(1),
    distanceText: dist,
  };
}

function formatLikeCount(n: unknown): string {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return '0';
  if (v >= 10000) return `${(v / 10000).toFixed(1)}万`;
  return String(Math.floor(v));
}

function mapStrategyCard(s: any) {
  const id = Number(s.id);
  return {
    ...s,
    id: Number.isFinite(id) ? id : s.id,
    cover: resolveMediaUrl(s.coverImage || s.cover_image),
    authorName: s.authorName || s.author_name || '匿名作者',
    likeLabel: formatLikeCount(s.likeCount ?? s.like_count),
  };
}

function mapHomeActivity(a: any) {
  const ymd = a.eventDate || a.event_date || '';
  const parts = typeof ymd === 'string' ? ymd.split('-') : [];
  const day = parts[2] ? String(parseInt(parts[2], 10)) : '--';
  const month = parts[1] ? `${parseInt(parts[1], 10)}月` : '';
  const id = Number(a.id);
  return {
    ...a,
    id: Number.isFinite(id) ? id : a.id,
    day,
    month,
    week: weekLabelCn(ymd),
    location: a.venueName || a.venue_name || '',
    cover: resolveMediaUrl(a.coverImage || a.cover_image),
    timeLine: a.timeRangeLabel || a.time_range_label || '',
    feeHint: a.feeHint || a.fee_hint || '',
  };
}

Page({
  _userGeo: null as { lat: number; lng: number } | null,

  data: {
    banners: [] as any[],
    categories: [
      { id: 1, code: 'SCENIC', name: '特色景点', emoji: '📍', bg: 'linear-gradient(145deg,#10b981,#059669)' },
      { id: 2, code: 'HOTEL', name: '酒店民宿', emoji: '🏨', bg: 'linear-gradient(145deg,#6366f1,#4f46e5)' },
      { id: 3, code: 'LIBRARY', name: '城市书房', emoji: '📚', bg: 'linear-gradient(145deg,#f59e0b,#d97706)' },
      { id: 4, code: 'FOOD', name: '特色美食', emoji: '☕', bg: 'linear-gradient(145deg,#ef4444,#dc2626)' },
      { id: 5, code: 'SHOP', name: '购物休闲', emoji: '🛍', bg: 'linear-gradient(145deg,#ec4899,#db2777)' },
      { id: 6, code: 'MUSEUM', name: '文博场馆', emoji: '🏛', bg: 'linear-gradient(145deg,#8b5cf6,#7c3aed)' },
      { id: 7, code: 'PARK', name: '公园绿地', emoji: '🌿', bg: 'linear-gradient(145deg,#22c55e,#16a34a)' },
      { id: 8, code: 'SHOW', name: '文艺演出', emoji: '🎵', bg: 'linear-gradient(145deg,#06b6d4,#0891b2)' },
    ] as any[],
    activities: [] as any[],
    strategyLeft: [] as any[],
    strategyRight: [] as any[],
    strategyTotal: 0,
    hotRecommend: [] as any[],
    loading: false,
    homeReady: false,
  },

  onLoad() {
    this.loadHomeData();
    this.refreshUserGeoAndHotDistances();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    if (this.data.homeReady) {
      this.refreshUserGeoAndHotDistances();
    }
  },

  refreshUserGeoAndHotDistances() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success: (res) => {
        (this as any)._userGeo = { lat: res.latitude, lng: res.longitude };
        const g = (this as any)._userGeo;
        const hotRecommend = (this.data.hotRecommend || []).map((item: any, i: number) =>
          buildHotRecommendItem(item, i, g.lat, g.lng)
        );
        if (hotRecommend.length) {
          this.setData({ hotRecommend });
        }
      },
      fail: () => {},
    });
  },

  async refreshHotOnly() {
    try {
      const raw = await api.getHotScenics();
      const g = (this as any)._userGeo;
      const hotRecommend = (raw || []).map((s: any, i: number) =>
        buildHotRecommendItem(s, i, g?.lat, g?.lng)
      );
      this.setData({ hotRecommend });
    } catch (e) {
      console.error('refresh hot failed', e);
    }
  },

  async loadHomeData() {
    this.setData({ loading: true });
    try {
      const [banners, hotScenics, upcomingActs, strategyPage] = await Promise.all([
        api.getBanners(),
        api.getHotScenics(),
        api.getActivityUpcoming(6).catch(() => []),
        api.getStrategyList(1, 8).catch(() => ({ list: [], total: 0 })),
      ]);
      const g = (this as any)._userGeo;
      const hotRecommend = (hotScenics || []).map((s: any, i: number) =>
        buildHotRecommendItem(s, i, g?.lat, g?.lng)
      );
      const activities = (upcomingActs || []).map((a: any) => mapHomeActivity(a));
      const rawStrategies = (strategyPage as any)?.list || [];
      const strategyCards = rawStrategies.map((s: any) => mapStrategyCard(s));
      const { left: strategyLeft, right: strategyRight } = splitStrategyMasonry(strategyCards);
      this.setData({
        banners: banners || [],
        hotRecommend,
        activities,
        strategyLeft,
        strategyRight,
        strategyTotal: Number((strategyPage as any)?.total) || 0,
        homeReady: true,
      });
      this.refreshUserGeoAndHotDistances();
    } catch (e) {
      console.error('loadHomeData', e);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  navigateToDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/scenic-detail/scenic-detail?id=${id}` });
  },

  onBannerTap(e: any) {
    const ds = e.currentTarget?.dataset || {};
    const raw = ds.linkId ?? ds.linkid;
    if (raw === undefined || raw === null || raw === '') return;
    const scenicId = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(scenicId) || scenicId <= 0) return;
    wx.navigateTo({ url: `/pages/scenic-detail/scenic-detail?id=${scenicId}` });
  },

  onDiscoverMore() {
    wx.navigateTo({ url: '/pages/category-scenic/category-scenic' });
  },

  onCategoryTap(e: any) {
    const code = e.currentTarget.dataset.code as string;
    if (code === 'SCENIC') {
      wx.navigateTo({ url: '/pages/category-scenic/category-scenic' });
      return;
    }
    wx.navigateTo({
      url: `/pages/category-poi/category-poi?code=${encodeURIComponent(code)}`,
    });
  },

  onActivityMore() {
    wx.navigateTo({ url: '/pages/activity-calendar/activity-calendar' });
  },

  onActivityTap(e: any) {
    const raw = e?.currentTarget?.dataset?.id;
    const id = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(id) || id <= 0) return;
    wx.navigateTo({ url: `/pages/activity-detail/activity-detail?id=${id}` });
  },

  onHotMore() {
    wx.navigateTo({ url: '/pages/category-scenic/category-scenic' });
  },

  onStrategyMore() {
    wx.navigateTo({ url: '/pages/strategy-list/strategy-list' });
  },

  onStrategyTap(e: any) {
    const raw = e?.currentTarget?.dataset?.id;
    const id = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(id) || id <= 0) return;
    wx.navigateTo({ url: `/pages/strategy-detail/strategy-detail?id=${id}` });
  },
});
