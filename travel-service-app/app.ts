// app.ts - 静默创建后端用户；微信头像昵称请用户在「我的」页通过官方填写能力完成
import { API_BASE_URL } from './config/env';

interface IAppOption {
  globalData: {
    userId?: number;
    openid?: string;
    userInfo?: any;
    token?: string;
  };
  silentLogin: () => Promise<void>;
  request: (url: string, method?: string, data?: any) => Promise<any>;
}

function ensureLocalOpenid(preferred?: string): string {
  const cached = wx.getStorageSync('openid');
  const openid = preferred || cached || 'wx_' + Date.now().toString(36);
  wx.setStorageSync('openid', openid);
  return openid;
}

App<IAppOption>({
  globalData: {
    userId: undefined,
    openid: undefined,
  },

  onLaunch() {
    const logs = wx.getStorageSync('logs') || [];
    logs.unshift(Date.now());
    wx.setStorageSync('logs', logs);
    this.silentLogin();
  },

  async silentLogin() {
    const cached = wx.getStorageSync('userInfo');
    if (cached && cached.id) {
      this.globalData.userId = cached.id;
      this.globalData.userInfo = cached;
      this.globalData.openid = ensureLocalOpenid(cached.openid);
      console.log('使用缓存用户:', cached.nickname);
      return;
    }

    const openid = ensureLocalOpenid();
    try {
      const user = await this.request('/api/user/login', 'POST', {
        openid: openid,
        nickname: '武汉游客',
        avatar: 'https://picsum.photos/id/64/200/200',
      });
      this.globalData.userId = user.id;
      this.globalData.openid = openid;
      this.globalData.userInfo = user;
      wx.setStorageSync('userId', user.id);
      wx.setStorageSync('userInfo', user);
      console.log('静默登录成功，ID:', user.id);
    } catch (e) {
      this.globalData.userId = undefined;
      this.globalData.userInfo = undefined;
    }
  },

  request(url: string, method: string = 'GET', data?: any) {
    const userId = wx.getStorageSync('userId');
    const baseUrl = API_BASE_URL;

    return new Promise((resolve, reject) => {
      wx.request({
        url: baseUrl + url,
        method: method as any,
        data: data,
        header: {
          'Content-Type': 'application/json',
          'X-User-Id': userId ? userId.toString() : '',
        },
        success: (res: any) => {
          if (res.statusCode === 200 && res.data.code === 0) {
            resolve(res.data.data);
          } else {
            wx.showToast({
              title: res.data?.message || '请求失败',
              icon: 'none',
            });
            reject(res.data);
          }
        },
        fail: (err) => {
          wx.showToast({ title: '网络错误，请确认后端已启动', icon: 'none' });
          reject(err);
        },
      });
    });
  },
});
