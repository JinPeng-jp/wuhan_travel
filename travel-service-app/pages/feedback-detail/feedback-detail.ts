import api from '../../services/api';
import { trackDetailPageView } from '../../utils/trackDetailView';
import { formatDisplayTime } from '../../utils/datetime';

const STORAGE_WX_LOGIN = 'wxProfileLogin';

let detailPollTimer: ReturnType<typeof setInterval> | null = null;

type FeedbackRow = Record<string, any>;
type FeedbackDetailResponse = FeedbackRow & {
  feedback?: FeedbackRow;
  messages?: any[];
};

function labelForKind(kind: string) {
  if (kind === 'COMPLAINT') return '您的投诉';
  if (kind === 'ADMIN_REPLY') return '官方回复';
  if (kind === 'USER_UNSATISFIED') return '您的跟进意见';
  return '说明';
}

function timeLabelForKind(kind: string) {
  if (kind === 'ADMIN_REPLY') return '回复时间';
  return '提交时间';
}

function panelClassForKind(kind: string) {
  if (kind === 'ADMIN_REPLY') return 'panel panel--reply';
  if (kind === 'USER_UNSATISFIED') return 'panel panel--warn';
  return 'panel';
}

Page({
  data: {
    id: 0,
    row: null as FeedbackRow | null,
    timeline: [] as any[],
    hasAdminReply: false,
    steps: [] as any[],
    canRespond: false,
    loading: true,
  },

  onLoad(query: Record<string, string | undefined>) {
    if (wx.getStorageSync(STORAGE_WX_LOGIN) !== true) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => wx.navigateBack({ delta: 1 }),
      });
      return;
    }
    const id = Number(query.id);
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' });
      return;
    }
    this.setData({ id });
    trackDetailPageView('FEEDBACK', id);
  },

  onShow() {
    if (this.data.id) {
      this.loadDetail();
      this.startDetailPoll();
    }
  },

  onHide() {
    this.stopDetailPoll();
  },

  onUnload() {
    this.stopDetailPoll();
  },

  onPullDownRefresh() {
    this.loadDetail({ silent: true }).finally(() => wx.stopPullDownRefresh());
  },

  startDetailPoll() {
    this.stopDetailPoll();
    detailPollTimer = setInterval(() => {
      if (this.data.id) {
        void this.loadDetail({ silent: true });
      }
    }, 20000);
  },

  stopDetailPoll() {
    if (detailPollTimer != null) {
      clearInterval(detailPollTimer);
      detailPollTimer = null;
    }
  },

  buildSteps(row: Record<string, any>) {
    const s = row.status;
    const hasReply = !!(row.adminReply && String(row.adminReply).trim());
    const waitingAgain = s === 0 && hasReply && row.userUnsatisfiedAt;

    return [
      {
        title: '已提交',
        desc: '我们已收到您的反馈',
        done: true,
        active: s === 0 && !hasReply,
      },
      {
        title: '官方回复',
        desc: waitingAgain
          ? '您曾表示不满意，工作人员将再次处理'
          : hasReply
            ? '请阅读下方回复并确认是否满意'
            : '等待工作人员处理',
        done: hasReply,
        active: s === 1 || waitingAgain || (s === 0 && !hasReply),
      },
      {
        title: '处理结束',
        desc: row.userSatisfied === 1 ? '感谢您的确认' : s === 2 ? '工单已关闭' : '确认满意后结束',
        done: s === 2,
        active: s === 2,
      },
    ];
  },

  async loadDetail(opts?: { silent?: boolean }) {
    const silent = opts?.silent === true;
    if (!silent) {
      this.setData({ loading: true });
    }
    try {
      const raw = (await api.getFeedbackDetail(this.data.id)) as FeedbackDetailResponse;
      const rawObj = raw && typeof raw === 'object' ? raw : {};
      const row = (rawObj.feedback && typeof rawObj.feedback === 'object' ? rawObj.feedback : rawObj) as FeedbackRow;
      const messages = Array.isArray(raw.messages) ? raw.messages : [];
      const hasAdminReply = messages.some((m: any) => m.kind === 'ADMIN_REPLY');
      const timeline = messages.map((m: any, i: number) => ({
        tid: m.id != null ? `id-${m.id}` : `i-${i}`,
        kind: m.kind,
        body: m.body,
        displayTime: formatDisplayTime(m.createTime),
        panelLabel: labelForKind(m.kind),
        timeLabel: timeLabelForKind(m.kind),
        panelClass: panelClassForKind(m.kind),
      }));
      const steps = this.buildSteps(row);
      const canRespond = row.status === 1 && row.userSatisfied !== 1;
      this.setData({
        row: {
          ...row,
          displayCreate: formatDisplayTime(row.createTime),
          displayReply: formatDisplayTime(row.adminRepliedAt),
          displayHandled: formatDisplayTime(row.handledAt),
          displaySatisfied: formatDisplayTime(row.userSatisfiedAt),
          displayUnsatisfied: formatDisplayTime(row.userUnsatisfiedAt),
        },
        timeline,
        hasAdminReply,
        steps,
        canRespond,
        loading: false,
      });
    } catch (e) {
      console.error(e);
      this.setData({ loading: false });
    }
  },

  onSatisfyTap() {
    wx.showModal({
      title: '确认满意',
      content: '确认后本投诉将标记为已结束，且不可再次操作。',
      confirmText: '确认满意',
      confirmColor: '#d43c33',
      success: async (res) => {
        if (!res.confirm) return;
        try {
          await api.submitFeedbackSatisfy(this.data.id);
          wx.showToast({ title: '感谢您的确认', icon: 'success' });
          await this.loadDetail({ silent: true });
        } catch {
          /* toast by request */
        }
      },
    });
  },

  onUnsatisfyTap() {
    wx.showModal({
      title: '仍不满意？',
      content: '',
      editable: true,
      placeholderText: '选填：说明原因（可不填）',
      confirmText: '提交',
      cancelText: '取消',
      success: async (res) => {
        if (!res.confirm) return;
        const note = (res.content && String(res.content).trim()) || undefined;
        try {
          await api.submitFeedbackUnsatisfied(this.data.id, note);
          wx.showToast({ title: '已提交，请等待新回复', icon: 'success' });
          await this.loadDetail({ silent: true });
        } catch {
          /* toast by request */
        }
      },
    });
  },
});
