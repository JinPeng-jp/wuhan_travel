import api from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import { splitStrategyMasonry } from '../../utils/strategyMasonry';

function formatLikeCount(n: unknown): string {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return '0';
  if (v >= 10000) return `${(v / 10000).toFixed(1)}万`;
  return String(Math.floor(v));
}

function mapCard(s: any) {
  const id = Number(s.id);
  return {
    ...s,
    id: Number.isFinite(id) ? id : s.id,
    cover: resolveMediaUrl(s.coverImage || s.cover_image),
    authorName: s.authorName || s.author_name || '匿名作者',
    likeLabel: formatLikeCount(s.likeCount ?? s.like_count),
  };
}

Page({
  data: {
    tag: '' as string,
    tagChips: [
      { key: '', label: '全部' },
      { key: '经典必玩', label: '经典' },
      { key: '文艺打卡', label: '文艺' },
      { key: '亲子游', label: '亲子' },
      { key: '美食攻略', label: '美食' },
      { key: '夜生活', label: '夜生活' },
      { key: '休闲', label: '休闲' },
    ],
    strategyLeft: [] as any[],
    strategyRight: [] as any[],
    allItems: [] as any[],
    total: 0,
    page: 0,
    loading: false,
    fetching: false,
    noMore: false,
  },

  onLoad(q: Record<string, string>) {
    const t = q.tag ? decodeURIComponent(q.tag) : '';
    this.setData({ tag: t });
    this.reload();
  },

  onScrollLower() {
    if (this.data.fetching || this.data.noMore) return;
    this.loadMore();
  },

  async onPullDownRefresh() {
    await this.reload();
    wx.stopPullDownRefresh();
  },

  async reload() {
    this.setData({
      fetching: false,
      loading: true,
      page: 0,
      allItems: [],
      strategyLeft: [],
      strategyRight: [],
      noMore: false,
      total: 0,
    });
    await this.loadMore();
  },

  async loadMore() {
    if (this.data.fetching) return;
    this.setData({ fetching: true, loading: true });
    try {
      const next = this.data.page + 1;
      const tag = this.data.tag || undefined;
      const raw = await api.getStrategyList(next, 10, tag);
      const list = (raw?.list || []).map(mapCard);
      const all = [...this.data.allItems, ...list];
      const { left, right } = splitStrategyMasonry(all);
      const total = Number(raw?.total) || 0;
      this.setData({
        allItems: all,
        strategyLeft: left,
        strategyRight: right,
        page: next,
        total,
        noMore: all.length >= total || list.length === 0,
        loading: false,
        fetching: false,
      });
    } catch (e) {
      console.error(e);
      this.setData({ loading: false, fetching: false });
    }
  },

  onChipTap(e: any) {
    const ds = e.currentTarget.dataset || {};
    const key = ds.key !== undefined && ds.key !== null ? String(ds.key) : '';
    if (key === this.data.tag) return;
    this.setData({ tag: key });
    this.reload();
  },

  onCardTap(e: any) {
    const raw = e?.currentTarget?.dataset?.id;
    const id = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isFinite(id) || id <= 0) return;
    wx.navigateTo({ url: `/pages/strategy-detail/strategy-detail?id=${id}` });
  },
});
