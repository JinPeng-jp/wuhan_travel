import api from '../../services/api';
import { trackDetailPageView } from '../../utils/trackDetailView';
import { formatDisplayTime } from '../../utils/datetime';
import { parseGuideMarkdown } from '../../utils/guideContent';
import { resolveMediaUrl } from '../../utils/media';

function formatLikeCount(n: unknown): string {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return '0';
  if (v >= 10000) return `${(v / 10000).toFixed(1)}万`;
  return String(Math.floor(v));
}

Page({
  data: {
    id: 0,
    detail: null as any,
    cover: '',
    leadParagraphs: [] as string[],
    guideSections: [] as { title: string; paragraphs: string[] }[],
    likeLabel: '0',
    authorLetter: '武',
    comments: [] as any[],
    commentInput: '',
    commentLen: 0,
    commentSheetVisible: false,
    commentSheetFocus: false,
    scrollInto: '',
    defaultAvatar: 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg',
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
    if (id > 0) trackDetailPageView('STRATEGY', id);
  },

  async load() {
    try {
      const [d, rawComments] = await Promise.all([
        api.getStrategyDetail(this.data.id),
        api.getStrategyComments(this.data.id).catch(() => []),
      ]);
      const parsed = parseGuideMarkdown(d?.content || '');
      const name = d?.authorName || '武汉';
      const letter = String(name).trim().charAt(0) || '游';
      const likeCount = d?.likeCount ?? d?.like_count ?? 0;
      const comments = (rawComments || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      this.setData({
        detail: d,
        cover: resolveMediaUrl(d?.coverImage || d?.cover_image),
        leadParagraphs: parsed.leadParagraphs,
        guideSections: parsed.sections,
        likeLabel: formatLikeCount(likeCount),
        authorLetter: letter,
        comments,
        loaded: true,
      });
    } catch (e) {
      console.error(e);
      this.setData({ detail: null, loaded: true });
    }
  },

  onShareAppMessage() {
    const d = this.data.detail;
    return {
      title: d?.title ? `「${d.title}」` : '武汉文旅攻略',
      path: `/pages/strategy-detail/strategy-detail?id=${this.data.id}`,
    };
  },

  noop() {},

  onOpenCommentSheet() {
    const draft = this.data.commentInput || '';
    this.setData({
      scrollInto: 'comments-anchor',
      commentSheetVisible: true,
      commentSheetFocus: false,
      commentLen: draft.length,
    });
    setTimeout(() => {
      this.setData({ commentSheetFocus: true });
    }, 200);
  },

  closeCommentSheet() {
    this.setData({
      commentSheetVisible: false,
      commentSheetFocus: false,
    });
  },

  onCommentSheetAreaFocus() {},

  onCommentInput(e: any) {
    const v = e.detail.value || '';
    this.setData({ commentInput: v, commentLen: v.length });
  },

  async submitComment() {
    const uid = wx.getStorageSync('userId');
    if (!uid) {
      wx.showModal({
        title: '登录后评论',
        content: '登录账号即可参与讨论。',
        confirmText: '去登录',
        cancelText: '取消',
        success: (r) => {
          if (r.confirm) wx.switchTab({ url: '/pages/user/user' });
        },
      });
      return;
    }
    const content = (this.data.commentInput || '').trim();
    if (!content) {
      wx.showToast({ title: '请输入评论内容', icon: 'none' });
      return;
    }
    try {
      await api.addStrategyComment(this.data.id, content);
      wx.showToast({ title: '发布成功', icon: 'success' });
      this.setData({
        commentInput: '',
        commentLen: 0,
        commentSheetVisible: false,
        commentSheetFocus: false,
      });
      const raw = await api.getStrategyComments(this.data.id);
      const comments = (raw || []).map((c: any) => ({
        ...c,
        avatar: resolveMediaUrl(c.avatar),
        displayCreateTime: formatDisplayTime(c.createTime),
        displayOfficialReplyTime: formatDisplayTime(c.officialReplyTime),
      }));
      this.setData({ comments });
    } catch (e) {
      console.error(e);
    }
  },

  onLikeTap() {
    const uid = wx.getStorageSync('userId');
    if (!uid) {
      wx.showModal({
        title: '登录后点赞',
        content: '点赞将记入你的账号，并避免重复点赞。',
        confirmText: '去登录',
        cancelText: '取消',
        success: (r) => {
          if (r.confirm) wx.switchTab({ url: '/pages/user/user' });
        },
      });
      return;
    }
    if (this.data.detail?.liked) {
      wx.showToast({ title: '你已经点过赞了', icon: 'none' });
      return;
    }
    this.doLike();
  },

  async doLike() {
    try {
      const r = await api.postStrategyLike(this.data.id);
      const likeCount = r?.likeCount ?? 0;
      this.setData({
        'detail.liked': true,
        'detail.likeCount': likeCount,
        likeLabel: formatLikeCount(likeCount),
      });
      wx.showToast({ title: '感谢支持', icon: 'success' });
    } catch (e) {
      console.error(e);
    }
  },
});
