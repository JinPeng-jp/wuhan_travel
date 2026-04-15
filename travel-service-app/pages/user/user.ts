// 「我的」：用户登录入口 + 弹层内 chooseAvatar / type=nickname，不再使用 getUserProfile
import api, { API_BASE_URL } from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';

const STORAGE_WX_LOGIN = 'wxProfileLogin';

function ensureOpenid(): string {
  let openid = wx.getStorageSync('openid');
  if (!openid) {
    openid = 'wx_' + Date.now().toString(36);
    wx.setStorageSync('openid', openid);
  }
  return openid;
}

Page({
  data: {
    userInfo: {} as any,
    userId: 0,
    wxProfileLogin: false,
    showLoginPanel: false,
    draftNickname: '',
    loginPreviewAvatar: '',
    favorites: [] as any[],
    checkins: [] as any[],
    comments: [] as any[],
  },

  onLoad() {
    this.loadUserData();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      const tab = this.getTabBar();
      tab.setData({ selected: 1 });
      if (!this.data.showLoginPanel) {
        tab.setData({ hidden: false });
      }
    }
    this.loadUserData();
  },

  onHide() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ hidden: false });
    }
  },

  noop() {},

  setTabBarHidden(hidden: boolean) {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ hidden });
    }
  },

  openLoginPanel() {
    const u = wx.getStorageSync('userInfo') || {};
    const already = wx.getStorageSync(STORAGE_WX_LOGIN) === true;
    this.setTabBarHidden(true);
    this.setData({
      showLoginPanel: true,
      draftNickname: already ? (u.nickname || this.data.draftNickname || '') : '',
      loginPreviewAvatar: already ? resolveMediaUrl(u.avatar || '') : '',
    });
  },

  closeLoginPanel() {
    this.setTabBarHidden(false);
    this.setData({ showLoginPanel: false });
  },

  async loadUserData() {
    const wxProfileLogin = wx.getStorageSync(STORAGE_WX_LOGIN) === true;
    const rawUid = wx.getStorageSync('userId');
    const userId = rawUid ? Number(rawUid) : 0;
    const cachedUser = wx.getStorageSync('userInfo');
    const cachedDisplay =
      cachedUser && typeof cachedUser === 'object'
        ? { ...cachedUser, avatar: resolveMediaUrl(cachedUser.avatar) }
        : cachedUser;
    const nick =
      (cachedDisplay && (cachedDisplay.nickname || cachedDisplay.nickName)) || '';
    this.setData({
      wxProfileLogin,
      userId,
      userInfo: cachedDisplay || {},
      draftNickname: nick,
    });

    try {
      if (!userId) {
        return;
      }
      const user = await api.getUserInfo();
      if (user) {
        const prev = wx.getStorageSync('userInfo') || {};
        wx.setStorageSync('userInfo', {
          ...prev,
          ...user,
          avatar: user.avatar,
          nickname: user.nickname,
        });
        const resolved = { ...user, avatar: resolveMediaUrl(user.avatar) };
        const dn = user.nickname || user.nickName || '';
        this.setData({
          userInfo: resolved,
          draftNickname: dn || this.data.draftNickname,
        });
      }
    } catch (err) {
      console.error('User data load failed', err);
    }
  },

  onChooseWechatAvatar(e: any) {
    const tempPath = e.detail?.avatarUrl;
    if (!tempPath) {
      wx.showToast({ title: '未获取到头像', icon: 'none' });
      return;
    }
    this.setData({ loginPreviewAvatar: tempPath });
    this.uploadAvatar(tempPath);
  },

  onNicknameInput(e: any) {
    this.setData({ draftNickname: e.detail.value || '' });
  },

  onNicknameBlur(e: any) {
    const v = (e.detail?.value || '').trim();
    if (v) {
      this.setData({ draftNickname: v });
    }
  },

  /** 表单提交：从 e.detail.value 取 nickname（含选用微信昵称、安全检测后的最终值） */
  async onLoginFormSubmit(e: any) {
    const fromForm = (e.detail?.value?.nickname || '').trim();
    const nick = fromForm || (this.data.draftNickname || '').trim();
    if (!nick) {
      wx.showToast({ title: '请填写昵称', icon: 'none' });
      return;
    }
    await this.completeWechatLogin(nick);
  },

  /** 弹层内登录：校验头像后 userLogin，并标记微信资料登录完成 */
  async completeWechatLogin(nick: string) {
    const stored = wx.getStorageSync('userInfo') || {};
    const avatarRaw = stored.avatar;
    if (!avatarRaw || String(avatarRaw).trim() === '') {
      wx.showToast({ title: '请先选择头像', icon: 'none' });
      return;
    }

    const openid = ensureOpenid();
    wx.showLoading({ title: '登录中', mask: true });
    try {
      const loginRes: any = await api.userLogin(openid, nick.trim(), avatarRaw);
      const prev = wx.getStorageSync('userInfo') || {};
      const merged: any = { ...prev, ...loginRes, nickname: nick, avatar: loginRes.avatar };
      wx.setStorageSync('userId', loginRes.id);
      wx.setStorageSync('userInfo', merged);
      wx.setStorageSync(STORAGE_WX_LOGIN, true);

      const app = getApp() as any;
      if (app.globalData) {
        app.globalData.userId = loginRes.id;
        app.globalData.userInfo = {
          ...merged,
          avatar: resolveMediaUrl(merged.avatar),
        };
      }

      this.setData({
        wxProfileLogin: true,
        showLoginPanel: false,
        userInfo: { ...merged, avatar: resolveMediaUrl(merged.avatar) },
        draftNickname: nick,
        userId: loginRes.id,
        loginPreviewAvatar: '',
      });
      this.setTabBarHidden(false);
      wx.showToast({ title: '登录成功', icon: 'success' });
    } catch (e) {
      wx.showToast({ title: '登录失败', icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  uploadAvatar(filePath: string) {
    const rawId = wx.getStorageSync('userId');
    const userId = Number(rawId);
    const uid = Number.isFinite(userId) && userId > 0 ? userId : 1;

    wx.uploadFile({
      url: `${API_BASE_URL}/api/user/upload-avatar`,
      filePath: filePath,
      name: 'avatar',
      formData: {
        userId: String(uid),
      },
      success: (res) => {
        const sc = (res as WechatMiniprogram.UploadFileSuccessCallbackResult).statusCode;
        if (sc !== 200) {
          console.error('upload-avatar http', sc, res.data);
          wx.showToast({ title: '上传失败(' + sc + ')', icon: 'none' });
          return;
        }
        try {
          let body: any = res.data;
          if (typeof body === 'string') {
            body = JSON.parse(body);
          }
          if (body.code === 0 && body.data) {
            this.applyUploadedAvatar(body.data as string);
          } else {
            wx.showToast({ title: body.message || '上传失败', icon: 'none' });
          }
        } catch (e) {
          console.error('upload-avatar parse', e, res.data);
          wx.showToast({ title: '服务器返回异常', icon: 'none' });
        }
      },
      fail: (err) => {
        console.error('upload-avatar fail', err);
        wx.showToast({ title: '网络上传失败', icon: 'none' });
      },
    });
  },

  applyUploadedAvatar(avatarUrl: string) {
    const userInfo = wx.getStorageSync('userInfo') || {};
    userInfo.avatar = avatarUrl;
    wx.setStorageSync('userInfo', userInfo);
    this.setData({
      loginPreviewAvatar: resolveMediaUrl(avatarUrl),
      userInfo: { ...this.data.userInfo, avatar: resolveMediaUrl(avatarUrl) },
    });
    wx.showToast({ title: '头像已就绪', icon: 'success' });
  },

  requireWxLogin(): boolean {
    if (!this.data.wxProfileLogin) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
      });
      return false;
    }
    return true;
  },

  goToMyList(e: any) {
    if (!this.requireWxLogin()) {
      return;
    }
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({
      url: `/pages/my-list/my-list?type=${type}`,
    });
  },

  showFeedback() {
    if (!this.requireWxLogin()) {
      return;
    }
    wx.showModal({
      title: '投诉反馈',
      content: '',
      placeholderText: '请输入您的投诉或建议...',
      editable: true,
      success: async (res) => {
        if (res.confirm && res.content && res.content.trim()) {
          try {
            await api.submitFeedback(res.content.trim());
            wx.showToast({ title: '感谢反馈', icon: 'success' });
          } catch (err) {
            wx.showToast({ title: '提交失败', icon: 'none' });
          }
        }
      },
    });
  },

  onLogoutTap() {
    if (!this.data.wxProfileLogin) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
      });
      return;
    }
    this.logout();
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: async (res) => {
        if (!res.confirm) {
          return;
        }
        const app = getApp() as any;
        app.globalData.userId = undefined;
        app.globalData.userInfo = undefined;
        app.globalData.openid = undefined;
        wx.clearStorageSync();
        try {
          if (typeof app.silentLogin === 'function') {
            await app.silentLogin();
          }
        } catch (e) {
          console.error('silentLogin after logout', e);
        }
        wx.reLaunch({ url: '/pages/index/index' });
      },
    });
  },
});
