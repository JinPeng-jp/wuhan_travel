// 「我的」：用户登录入口 + 原生 chooseAvatar / type=nickname，不再使用 getUserProfile
import api, { API_BASE_URL } from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';

const STORAGE_WX_LOGIN = 'wxProfileLogin';
const TOURIST_APPID = 'touristappid';

function ensureOpenid(): string {
  let openid = wx.getStorageSync('openid');
  if (!openid) {
    openid = 'wx_' + Date.now().toString(36);
    wx.setStorageSync('openid', openid);
  }
  return openid;
}

function getMiniProgramAppId(): string {
  try {
    const accountInfo = (wx as any).getAccountInfoSync?.();
    return accountInfo?.miniProgram?.appId || '';
  } catch (e) {
    return '';
  }
}

function canUseWechatProfileFill(): boolean {
  const appId = getMiniProgramAppId();
  if (!appId || appId === TOURIST_APPID) {
    return false;
  }
  return (
    typeof wx.canIUse === 'function' &&
    wx.canIUse('button.open-type.chooseAvatar') &&
    wx.canIUse('input.type.nickname')
  );
}

Page({
  data: {
    userInfo: {} as any,
    userId: 0,
    wxProfileLogin: false,
    showLoginPanel: false,
    draftNickname: '',
    loginPreviewAvatar: '',
    avatarFilePath: '',
    uploadedAvatar: '',
    avatarSourceLabel: '',
    profileFillSupported: false,
    nicknameInputFocus: false,
    isUploadingAvatar: false,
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
      tab.setData({ selected: 3 });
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
    const profileFillSupported = canUseWechatProfileFill();
    const existingAvatar = u.avatar || '';
    this.setTabBarHidden(true);
    this.setData({
      showLoginPanel: true,
      profileFillSupported,
      draftNickname: already ? (u.nickname || this.data.draftNickname || '') : '',
      loginPreviewAvatar: already && existingAvatar ? resolveMediaUrl(existingAvatar) : '',
      avatarFilePath: '',
      uploadedAvatar: already && existingAvatar ? existingAvatar : '',
      avatarSourceLabel: already && existingAvatar ? '已选择头像' : '',
      nicknameInputFocus: false,
      isUploadingAvatar: false,
    });
  },

  closeLoginPanel() {
    this.setTabBarHidden(false);
    this.setData({
      showLoginPanel: false,
      nicknameInputFocus: false,
    });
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
    this.handleAvatarSelected(tempPath, '已选择头像');
  },

  onWechatProfileError(e: any) {
    console.warn('wechat profile fill unavailable', e.detail || e);
    this.setData({
      profileFillSupported: false,
    });
    this.showWechatProfileUnavailable();
  },

  showWechatProfileUnavailable() {
    const appId = getMiniProgramAppId();
    const isTourist = !appId || appId === TOURIST_APPID;
    wx.showModal({
      title: '微信资料同步不可用',
      content: isTourist
        ? '当前项目使用 touristappid，游客模式没有微信头像昵称开放能力。请在 project.config.json 配置真实小程序 AppID，并在微信公众平台完成隐私与接口权限配置后重新编译。'
        : '当前环境未开放微信头像昵称能力。请确认基础库版本、真机调试环境、微信公众平台隐私配置与接口权限。',
      showCancel: false,
    });
  },

  handleAvatarSelected(filePath?: string, sourceLabel = '已选择头像') {
    if (!filePath) {
      wx.showToast({ title: '未获取到头像', icon: 'none' });
      return;
    }
    this.setData({
      loginPreviewAvatar: filePath,
      avatarFilePath: filePath,
      uploadedAvatar: '',
      avatarSourceLabel: sourceLabel,
    });
    wx.showToast({ title: '头像已选择', icon: 'success' });
  },

  onNicknameInput(e: any) {
    this.setData({ draftNickname: e.detail.value || '' });
  },

  focusNicknameInput() {
    if (this.data.nicknameInputFocus) {
      this.setData({ nicknameInputFocus: false }, () => {
        this.setData({ nicknameInputFocus: true });
      });
      return;
    }
    this.setData({ nicknameInputFocus: true });
  },

  onNicknameFocus() {},

  onNicknameBlur(e: any) {
    const v = (e.detail?.value || '').trim();
    if (v) {
      this.setData({ draftNickname: v });
    }
    this.setData({ nicknameInputFocus: false });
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
    const cleanNick = nick.trim();
    const stored = wx.getStorageSync('userInfo') || {};
    const pendingAvatarFile = this.data.avatarFilePath;
    let avatarRaw = this.data.uploadedAvatar;
    if (!pendingAvatarFile && !avatarRaw && this.data.wxProfileLogin && stored.avatar) {
      avatarRaw = stored.avatar;
    }
    if (!pendingAvatarFile && (!avatarRaw || String(avatarRaw).trim() === '')) {
      wx.showToast({ title: '请先选择头像', icon: 'none' });
      return;
    }

    const openid = ensureOpenid();
    wx.showLoading({ title: pendingAvatarFile ? '上传中' : '登录中', mask: true });
    try {
      let userId = this.getCurrentUserId();
      if (!userId) {
        const created: any = await api.userLogin(openid, cleanNick, avatarRaw || undefined);
        userId = Number(created?.id);
        if (!Number.isFinite(userId) || userId <= 0) {
          throw new Error('登录失败');
        }
        wx.setStorageSync('userId', userId);
      }

      if (pendingAvatarFile) {
        avatarRaw = await this.uploadAvatar(pendingAvatarFile, userId, false);
      }

      const loginRes: any = await api.userLogin(openid, cleanNick, avatarRaw);
      const prev = wx.getStorageSync('userInfo') || {};
      const merged: any = { ...prev, ...loginRes, nickname: cleanNick, avatar: loginRes.avatar || avatarRaw };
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
        draftNickname: cleanNick,
        userId: loginRes.id,
        loginPreviewAvatar: '',
        avatarFilePath: '',
        uploadedAvatar: '',
        avatarSourceLabel: '',
      });
      this.setTabBarHidden(false);
      wx.showToast({ title: '登录成功', icon: 'success' });
    } catch (e) {
      console.error('wechat profile login failed', e);
      const title = e instanceof Error && e.message ? e.message : '登录失败';
      wx.showToast({ title, icon: 'none' });
    } finally {
      wx.hideLoading();
    }
  },

  getCurrentUserId(): number {
    const rawId = wx.getStorageSync('userId');
    const userId = Number(rawId);
    return Number.isFinite(userId) && userId > 0 ? userId : 0;
  },

  uploadAvatar(filePath: string, userId: number, showReadyToast = true): Promise<string> {
    if (!Number.isFinite(userId) || userId <= 0) {
      return Promise.reject(new Error('请先登录后上传'));
    }

    this.setData({ isUploadingAvatar: true });
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${API_BASE_URL}/api/user/upload-avatar`,
        filePath,
        name: 'avatar',
        formData: {
          userId: String(userId),
        },
        success: (res) => {
          const sc = (res as WechatMiniprogram.UploadFileSuccessCallbackResult).statusCode;
          if (sc !== 200) {
            console.error('upload-avatar http', sc, res.data);
            reject(new Error('上传失败(' + sc + ')'));
            return;
          }
          try {
            let body: any = res.data;
            if (typeof body === 'string') {
              body = JSON.parse(body);
            }
            if (body.code === 0 && body.data) {
              this.applyUploadedAvatar(body.data as string, showReadyToast);
              resolve(body.data as string);
            } else {
              reject(new Error(body.message || '上传失败'));
            }
          } catch (e) {
            console.error('upload-avatar parse', e, res.data);
            reject(new Error('服务器返回异常'));
          }
        },
        fail: (err) => {
          console.error('upload-avatar fail', err);
          reject(new Error('网络上传失败'));
        },
        complete: () => {
          this.setData({ isUploadingAvatar: false });
        },
      });
    });
  },

  applyUploadedAvatar(avatarUrl: string, showReadyToast = true) {
    const userInfo = wx.getStorageSync('userInfo') || {};
    userInfo.avatar = avatarUrl;
    wx.setStorageSync('userInfo', userInfo);
    this.setData({
      loginPreviewAvatar: resolveMediaUrl(avatarUrl),
      avatarFilePath: '',
      uploadedAvatar: avatarUrl,
      avatarSourceLabel: '已上传头像',
      userInfo: { ...this.data.userInfo, avatar: resolveMediaUrl(avatarUrl) },
    });
    if (showReadyToast) {
      wx.showToast({ title: '头像已就绪', icon: 'success' });
    }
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

  goFeedbackCenter() {
    if (!this.requireWxLogin()) {
      return;
    }
    wx.navigateTo({ url: '/pages/feedback-list/feedback-list' });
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
        app.globalData.openid = wx.getStorageSync('openid');
        wx.removeStorageSync('userId');
        wx.removeStorageSync('userInfo');
        wx.removeStorageSync(STORAGE_WX_LOGIN);
        wx.reLaunch({ url: '/pages/index/index' });
      },
    });
  },
});
