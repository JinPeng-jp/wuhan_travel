import api from '../../services/api';

const STORAGE_WX_LOGIN = 'wxProfileLogin';

Page({
  data: {
    content: '',
    submitting: false,
  },

  onLoad() {
    if (wx.getStorageSync(STORAGE_WX_LOGIN) !== true) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => wx.navigateBack({ delta: 1 }),
      });
    }
  },

  onInput(e: any) {
    this.setData({ content: e.detail.value });
  },

  async submit() {
    const text = (this.data.content || '').trim();
    if (!text) {
      wx.showToast({ title: '请填写投诉或建议', icon: 'none' });
      return;
    }
    if (text.length < 4) {
      wx.showToast({ title: '内容请至少 4 个字', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    try {
      await api.submitFeedback(text);
      wx.showToast({ title: '提交成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack({ delta: 1 });
      }, 500);
    } catch (e) {
      console.error(e);
    } finally {
      this.setData({ submitting: false });
    }
  },
});
