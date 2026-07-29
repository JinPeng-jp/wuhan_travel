import api from '../../services/api';
import { formatDisplayTime } from '../../utils/datetime';

const STORAGE_WX_LOGIN = 'wxProfileLogin';

let listPollTimer: ReturnType<typeof setInterval> | null = null;

function statusMeta(status: number, userSatisfied?: number, userUnsatisfiedAt?: string | null, hasReply?: boolean) {
  if (status === 0 && hasReply && userUnsatisfiedAt) {
    return { text: '待再次处理', cls: 'chip--again' };
  }
  if (status === 0) return { text: '待处理', cls: 'chip--wait' };
  if (status === 1) return { text: '已回复·待您确认', cls: 'chip--reply' };
  if (status === 2 && userSatisfied === 1) return { text: '已结束', cls: 'chip--done' };
  if (status === 2) return { text: '已结案', cls: 'chip--closed' };
  return { text: '—', cls: 'chip--wait' };
}

Page({
  data: {
    list: [] as any[],
    total: 0,
    loading: false,
  },

  onLoad() {
    if (wx.getStorageSync(STORAGE_WX_LOGIN) !== true) {
      wx.showModal({
        title: '提示',
        content: '请先登录后查看投诉进度',
        showCancel: false,
        success: () => wx.navigateBack({ delta: 1 }),
      });
      return;
    }
  },

  onShow() {
    if (wx.getStorageSync(STORAGE_WX_LOGIN) === true) {
      this.loadList();
      this.startListPoll();
    }
  },

  onHide() {
    this.stopListPoll();
  },

  onUnload() {
    this.stopListPoll();
  },

  onPullDownRefresh() {
    this.loadList().finally(() => wx.stopPullDownRefresh());
  },

  startListPoll() {
    this.stopListPoll();
    listPollTimer = setInterval(() => {
      this.loadList({ silent: true });
    }, 20000);
  },

  stopListPoll() {
    if (listPollTimer != null) {
      clearInterval(listPollTimer);
      listPollTimer = null;
    }
  },

  async loadList(opts?: { silent?: boolean }) {
    const silent = opts?.silent === true;
    if (!silent) {
      this.setData({ loading: true });
    }
    try {
      const d = (await api.getFeedbackPage(1, 30)) as { records?: any[]; total?: number };
      const records = d?.records || [];
      const list = records.map((item: any) => {
        const hasReply = !!(item.adminReply && String(item.adminReply).trim());
        const m = statusMeta(item.status, item.userSatisfied, item.userUnsatisfiedAt, hasReply);
        return {
          ...item,
          displayTime: formatDisplayTime(item.createTime),
          statusText: m.text,
          statusClass: m.cls,
        };
      });
      this.setData({ list, total: d?.total ?? 0 });
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) {
        this.setData({ loading: false });
      }
    }
  },

  goSubmit() {
    wx.navigateTo({ url: '/pages/feedback-submit/feedback-submit' });
  },

  openDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    if (id == null) return;
    wx.navigateTo({ url: `/pages/feedback-detail/feedback-detail?id=${id}` });
  },
});
