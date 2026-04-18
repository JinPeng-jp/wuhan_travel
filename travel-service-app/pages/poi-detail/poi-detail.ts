import api from '../../services/api';
import { trackDetailPageView } from '../../utils/trackDetailView';
import { formatDisplayTime } from '../../utils/datetime';
import { resolveMediaUrl } from '../../utils/media';
import { buildPoiImageUrls } from '../../utils/poiMedia';

Page({
  data: {
    id: 0,
    detail: {} as any,
    images: [] as string[],
    detailSwiperMulti: false,
    addressLine: '',
    comments: [] as any[],
    commentInput: '',
    priceText: '',
    visitLine: '',
    introTitle: '介绍',
    loaded: false,
  },

  onLoad(q: Record<string, string>) {
    const id = parseInt(q.id || '0', 10) || 0;
    this.setData({ id });
    if (id) this.loadAll();
    else this.setData({ loaded: true });
  },

  onShow() {
    const id = Number(this.data.id);
    if (id > 0) trackDetailPageView('POI', id);
  },

  async loadAll() {
    try {
      const [detail, rawComments] = await Promise.all([
        api.getPoiDetail(this.data.id),
        api.getCommentsByPoiId(this.data.id),
      ]);
      const comments = (rawComments || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      const images = buildPoiImageUrls(detail || {});
      const detailSwiperMulti = images.length > 1;
      const loc = (detail?.location || '').trim();
      const short = (detail?.shortAddress || detail?.short_address || '').trim();
      const addressLine = loc || short || '';
      const pl = (detail?.priceLabel || detail?.price_label || '').trim();
      const pa = detail?.priceAmount ?? detail?.price_amount;
      const priceText = pl || (pa != null && pa !== '' ? `¥${pa}` : '');
      const prefix = detail?.visitTimePrefix || '建议停留';
      const pt = detail?.playTime || detail?.play_time;
      const visitLine = pt ? `${prefix} ${pt}` : '';
      const introTitle = detail?.introSectionTitle || '介绍';
      this.setData({
        detail: detail || {},
        images,
        detailSwiperMulti,
        addressLine,
        comments,
        priceText,
        visitLine,
        introTitle,
        loaded: true,
      });
    } catch (e) {
      console.error(e);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ loaded: true });
    }
  },

  async handleFavorite() {
    try {
      await api.togglePoiFavorite(this.data.id);
      const detail = await api.getPoiDetail(this.data.id);
      const images = buildPoiImageUrls(detail || {});
      const detailSwiperMulti = images.length > 1;
      const loc = (detail?.location || '').trim();
      const short = (detail?.shortAddress || detail?.short_address || '').trim();
      const addressLine = loc || short || '';
      this.setData({ detail: detail || {}, images, detailSwiperMulti, addressLine });
      wx.showToast({
        title: detail.isFavorited ? '收藏成功' : '已取消收藏',
        icon: 'success',
      });
    } catch {
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  async handleCheckin() {
    try {
      await api.poiCheckin(this.data.id);
      wx.showToast({ title: '打卡成功！', icon: 'success' });
      this.loadAll();
    } catch {
      wx.showToast({ title: '打卡失败', icon: 'none' });
    }
  },

  onCommentInput(e: any) {
    this.setData({ commentInput: e.detail.value });
  },

  async submitComment() {
    const content = this.data.commentInput.trim();
    if (!content) return;
    try {
      await api.addCommentPoi(this.data.id, content);
      wx.showToast({ title: '评论成功', icon: 'success' });
      this.setData({ commentInput: '' });
      const raw = await api.getCommentsByPoiId(this.data.id);
      const comments = (raw || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      this.setData({ comments });
    } catch {
      wx.showToast({ title: '评论失败', icon: 'none' });
    }
  },
});
