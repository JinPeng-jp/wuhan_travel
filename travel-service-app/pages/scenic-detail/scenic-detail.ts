// scenic-detail.ts - 优化版，底部固定输入框 + 美化评论
import api from '../../services/api';
import { formatDisplayTime } from '../../utils/datetime';
import { resolveMediaUrl } from '../../utils/media';
import { buildScenicDetailImageUrls } from '../../utils/scenicMedia';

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

  async loadDetail() {
    this.setData({ loading: true });
    try {
      const [scenicData, commentsData] = await Promise.all([
        api.getScenicDetail(this.data.id),
        api.getComments(this.data.id)
      ]);
      
      const comments = (commentsData || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      const scenic = scenicData || {};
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
    } catch (err) {
      console.error(err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  async handleFavorite() {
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

    try {
      await api.addComment(this.data.id, content);
      wx.showToast({ title: '评论成功', icon: 'success' });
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
