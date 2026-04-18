import api from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import { groupActivitiesByDate, monthTitleCn, padMonthRange, weekLabelCn } from '../../utils/activityUi';

Page({
  data: {
    year: 0,
    month: 0,
    monthTitle: '',
    groups: [] as any[],
    loading: false,
    empty: false,
  },

  onLoad() {
    const d = new Date();
    this.setMonth(d.getFullYear(), d.getMonth() + 1);
  },

  setMonth(y: number, m: number) {
    if (m < 1) {
      y -= 1;
      m = 12;
    } else if (m > 12) {
      y += 1;
      m = 1;
    }
    this.setData({ year: y, month: m, monthTitle: monthTitleCn(y, m) });
    this.loadMonth(y, m);
  },

  async loadMonth(y: number, m: number) {
    const { from, to } = padMonthRange(y, m);
    this.setData({ loading: true, empty: false });
    try {
      const raw = await api.getActivityCalendar(from, to);
      const list = (raw || []).map((a: any) => ({
        ...a,
        coverImage: resolveMediaUrl(a.coverImage || a.cover_image),
        weekLabel: weekLabelCn(a.eventDate),
        _rowKey: `${a.eventDate || ''}_${a.id}`,
      }));
      const groups = groupActivitiesByDate(list);
      this.setData({ groups, empty: !groups.length, loading: false });
    } catch (e) {
      console.error(e);
      this.setData({ loading: false, empty: true, groups: [] });
    }
  },

  onPrevMonth() {
    const { year, month } = this.data;
    this.setMonth(year, month - 1);
  },

  onNextMonth() {
    const { year, month } = this.data;
    this.setMonth(year, month + 1);
  },

  onTapItem(e: any) {
    const id = e.currentTarget.dataset.id;
    if (id) wx.navigateTo({ url: `/pages/activity-detail/activity-detail?id=${id}` });
  },
});
