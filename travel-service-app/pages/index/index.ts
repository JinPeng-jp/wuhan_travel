import api from '../../services/api';
import { buildHomeCategorySlots } from '../../utils/poiCategoryUi';
import { weekLabelCn } from '../../utils/activityUi';
import { resolveMediaUrl } from '../../utils/media';
import { splitStrategyMasonry } from '../../utils/strategyMasonry';
import { distanceTextForPoi } from '../../utils/geo';

const HOT_TAGS = ['必游', '娱乐', '文艺', '热门', '经典'];

/** 管理端「热门推荐位」→ 首页横滑卡片（POI 详情） */
function buildHomeHotRow(raw: any, index: number, userLat?: number, userLng?: number) {
  const poiId = Number(raw.poiId ?? raw.poi_id) || 0;
  const coverImage = resolveMediaUrl(String(raw.coverImage ?? raw.cover_image ?? '').trim());
  const lat = raw.latitude != null ? Number(raw.latitude) : NaN;
  const lng = raw.longitude != null ? Number(raw.longitude) : NaN;
  const dist =
    userLat != null && userLng != null && Number.isFinite(lat) && Number.isFinite(lng)
      ? distanceTextForPoi(userLat, userLng, lat, lng)
      : '';
  const tagRaw = String(raw.slotTag ?? raw.slot_tag ?? '').trim();
  const tag = tagRaw || HOT_TAGS[index % HOT_TAGS.length];
  const ra = raw.ratingAvg != null ? Number(raw.ratingAvg) : raw.rating_avg != null ? Number(raw.rating_avg) : NaN;
  const rating = Number.isFinite(ra) && ra > 0 ? Math.min(5, ra) : Math.min(5, 4.2 + (poiId % 9) / 10);
  return {
    id: poiId,
    poiId,
    name: String(raw.name ?? '').trim(),
    coverImage,
    hotCoverImage: coverImage,
    hotImages: coverImage ? [coverImage] : [],
    tag,
    ratingText: rating.toFixed(1),
    distanceText: dist,
    latitude: lat,
    longitude: lng,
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
  /** 原始接口数据，定位成功后只重算距离 */
  _homeHotRaw: [] as any[],

  data: {
    banners: [] as any[],
    categories: buildHomeCategorySlots([]) as any[],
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
        const raw = (this as any)._homeHotRaw || [];
        const hotRecommend = raw.map((r: any, i: number) => buildHomeHotRow(r, i, g.lat, g.lng));
        if (hotRecommend.length) {
          this.setData({ hotRecommend });
        }
      },
      fail: () => {},
    });
  },

  async refreshHotOnly() {
    try {
      const raw = await api.getHomeHotRecommend();
      (this as any)._homeHotRaw = raw || [];
      const g = (this as any)._userGeo;
      const hotRecommend = ((raw || []) as any[]).map((r: any, i: number) =>
        buildHomeHotRow(r, i, g?.lat, g?.lng)
      );
      this.setData({ hotRecommend });
    } catch (e) {
      console.error('refresh home hot failed', e);
    }
  },

  async loadHomeData() {
    this.setData({ loading: true });
    try {
      const [banners, homeHotRaw, upcomingActs, strategyPage, poiCats] = await Promise.all([
        api.getBanners(),
        api.getHomeHotRecommend().catch(() => []),
        api.getActivityUpcoming(6).catch(() => []),
        api.getStrategyList(1, 8).catch(() => ({ list: [], total: 0 })),
        api.getPoiCategories().catch(() => []),
      ]);
      (this as any)._homeHotRaw = homeHotRaw || [];
      const g = (this as any)._userGeo;
      const hotRecommend = ((homeHotRaw || []) as any[]).map((r: any, i: number) =>
        buildHomeHotRow(r, i, g?.lat, g?.lng)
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
        categories: buildHomeCategorySlots(Array.isArray(poiCats) ? poiCats : []),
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
    if (!id) return;
    wx.navigateTo({ url: `/pages/poi-detail/poi-detail?id=${id}` });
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

  onSearchTap() {
    wx.navigateTo({ url: '/pages/search/search' });
  },

  onTripPlannerTap() {
    wx.navigateTo({ url: '/pages/trip-planner/trip-planner' });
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
    wx.navigateTo({ url: '/pages/hot-recommend-list/hot-recommend-list' });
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
