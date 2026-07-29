import api from '../../services/api';
import { trackDetailPageView } from '../../utils/trackDetailView';
import { resolveMediaUrl } from '../../utils/media';
import { weekLabelCn } from '../../utils/activityUi';
import { openNavigation } from '../../utils/navigation';

Page({
  data: {
    id: 0,
    detail: null as any,
    cover: '',
    weekLabel: '',
    hasMap: false,
    loaded: false,
  },

  onLoad(q: Record<string, string>) {
    const id = parseInt(q.id || '0', 10) || 0;
    this.setData({ id });
    if (id) this.load();
    else this.setData({ loaded: true });
  },

  onShow() {
    const id = Number(this.data.id);
    if (id > 0) trackDetailPageView('ACTIVITY', id);
  },

  async load() {
    try {
      const d = await api.getActivityDetail(this.data.id);
      const lat = d?.latitude != null ? Number(d.latitude) : NaN;
      const lng = d?.longitude != null ? Number(d.longitude) : NaN;
      const hasMap = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) > 1e-6 && Math.abs(lng) > 1e-6;
      const merged = {
        ...d,
        recurrenceLabel: d?.recurrenceLabel || d?.recurrence_label || '',
      };
      this.setData({
        detail: merged,
        cover: resolveMediaUrl(d?.coverImage || d?.cover_image),
        weekLabel: weekLabelCn(d?.eventDate),
        hasMap,
        loaded: true,
      });
    } catch (e) {
      console.error(e);
      this.setData({ detail: null, cover: '', weekLabel: '', hasMap: false, loaded: true });
    }
  },

  onOpenMap() {
    const d = this.data.detail;
    if (!d) return;
    const lat = Number(d.latitude);
    const lng = Number(d.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      wx.showToast({ title: '暂无精确坐标', icon: 'none' });
      return;
    }
    openNavigation({
      latitude: lat,
      longitude: lng,
      name: d.venueName || '活动地点',
      address: d.venueName || '',
      scale: 15,
    });
  },

  onShareAppMessage() {
    const d = this.data.detail;
    return {
      title: d?.title ? `「${d.title}」` : '武汉文旅活动',
      path: `/pages/activity-detail/activity-detail?id=${this.data.id}`,
    };
  },
});
