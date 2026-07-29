// scenic-detail.ts - 优化版，底部固定输入框 + 美化评论
import api from '../../services/api';
import { trackDetailPageView } from '../../utils/trackDetailView';
import { formatDisplayTime } from '../../utils/datetime';
import { resolveMediaUrl } from '../../utils/media';
import { buildScenicDetailImageUrls } from '../../utils/scenicMedia';
import { requireProfileLogin } from '../../utils/auth';
import { openNavigation } from '../../utils/navigation';

Page({
  data: {
    id: 0,
    scenic: {} as any,
    comments: [] as any[],
    commentInput: '',
    loading: false
  },

  onLoad(query: any) {
    this.setData({ id: parseInt(query.id) || 1 });
    this.loadDetail();
  },

  onShow() {
    const id = Number(this.data.id);
    if (id > 0) trackDetailPageView('SCENIC', id);
  },

  async loadDetail() {
    this.setData({ loading: true });
    let scenic: any = {};
    let comments: any[] = [];
    try {
      try {
        scenic = (await api.getScenicDetail(this.data.id)) || {};
      } catch (e) {
        console.error('getScenicDetail', e);
        wx.showToast({ title: '景点信息加载失败', icon: 'none' });
      }
      try {
        const commentsData = await api.getComments(this.data.id);
        comments = (commentsData || []).map((c: any) => ({
          ...c,
          avatar: resolveMediaUrl(c.avatar),
          displayCreateTime: formatDisplayTime(c.createTime),
          displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
        }));
      } catch (e) {
        console.error('getComments', e);
      }
      const images = buildScenicDetailImageUrls(scenic);
      const scenicSwiperMulti = images.length > 1;
      this.setData({
        scenic: {
          ...scenic,
          images,
          scenicSwiperMulti,
        },
        comments,
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  onOpenMap() {
    const scenic = this.data.scenic || {};
    const latitude = Number(scenic.latitude ?? scenic.lat);
    const longitude = Number(scenic.longitude ?? scenic.lng);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || (Math.abs(latitude) < 1e-6 && Math.abs(longitude) < 1e-6)) {
      wx.showToast({ title: '暂无精确坐标', icon: 'none' });
      return;
    }

    openNavigation({
      latitude,
      longitude,
      name: scenic.name || '目的地',
      address: scenic.location || '',
      scale: 16,
    });
  },

  async handleFavorite() {
    if (!requireProfileLogin('收藏景点')) return;
    try {
      await api.toggleFavorite(this.data.id);
      const updated = await api.getScenicDetail(this.data.id);
      const images = buildScenicDetailImageUrls(updated);
      this.setData({
        scenic: {
          ...updated,
          images,
          scenicSwiperMulti: images.length > 1,
        },
      });
      wx.showToast({
        title: updated.isFavorited ? '收藏成功' : '已取消收藏',
        icon: 'success'
      });
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  },

  async handleCheckin() {
    if (!requireProfileLogin('打卡')) return;
    try {
      await api.checkin(this.data.id);
      wx.showToast({ title: '打卡成功！', icon: 'success' });
      this.loadDetail();
    } catch (e) {
      wx.showToast({ title: '打卡失败', icon: 'none' });
    }
  },

  onCommentInput(e: any) {
    this.setData({ commentInput: e.detail.value });
  },

  async submitComment() {
    const content = this.data.commentInput.trim();
    if (!content) return;
    if (!requireProfileLogin('发表评论')) return;

    try {
      await api.addComment(this.data.id, content);
      this.setData({ commentInput: '' });
      
      // 刷新评论列表
      const raw = await api.getComments(this.data.id);
      const comments = (raw || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      this.setData({ comments });
    } catch (e) {
      wx.showToast({ title: '评论失败，请稍后重试', icon: 'none' });
    }
  }
});
