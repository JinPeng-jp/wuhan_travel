// API utility for mini program - centralized requests
import { API_BASE_URL } from '../config/env';

export { API_BASE_URL };
const BASE_URL = API_BASE_URL;

export const api = {
  // Banner
  getBanners: () => {
    return request('/api/banner/list', 'GET');
  },

  getActivityUpcoming: (limit = 8) => {
    return request(`/api/activity/upcoming?limit=${limit}`, 'GET');
  },

  getActivityCalendar: (from: string, to: string) => {
    return request(`/api/activity/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, 'GET');
  },

  getActivityDetail: (id: number) => {
    return request(`/api/activity/detail/${id}`, 'GET');
  },

  getStrategyList: (page = 1, size = 10, tag?: string) => {
    let q = `page=${page}&size=${size}`;
    if (tag) q += `&tag=${encodeURIComponent(tag)}`;
    return request(`/api/strategy/list?${q}`, 'GET');
  },

  getStrategyDetail: (id: number) => {
    return request(`/api/strategy/detail/${id}`, 'GET');
  },

  postStrategyLike: (id: number) => {
    return request(`/api/strategy/like/${id}`, 'POST');
  },

  getStrategyComments: (strategyId: number) => {
    return request(`/api/comment/list?strategyId=${strategyId}`, 'GET');
  },

  addStrategyComment: (strategyId: number, content: string) => {
    return request('/api/comment/add', 'POST', { strategyId, content });
  },

  // Scenic
  getHotScenics: () => {
    return request('/api/scenic/hot', 'GET');
  },

  /** 首页「热门推荐」横滑：与管理端 home_hot_poi 槽位一致（玩转武汉 POI） */
  getHomeHotRecommend: () => {
    return request('/api/poi/home-hot', 'GET');
  },

  getScenicDetail: (id: number) => {
    return request(`/api/scenic/detail/${id}`, 'GET');
  },

  /** 启用中的 POI 标签，顺序与后台 sort_order 一致（小程序首页/地图/我的列表） */
  getPoiCategories: () => {
    return request('/api/poi/categories', 'GET');
  },

  getPoiList: (categoryCode: string) => {
    const c = encodeURIComponent(categoryCode);
    return request(`/api/poi/list?categoryCode=${c}`, 'GET');
  },

  getPoiDetail: (id: number) => {
    return request(`/api/poi/detail/${id}`, 'GET');
  },

  togglePoiFavorite: (poiId: number) => {
    return request('/api/poi/favorite', 'POST', { poiId });
  },

  poiCheckin: (poiId: number) => {
    return request('/api/poi/checkin', 'POST', { poiId });
  },

  getCommentsByPoiId: (poiId: number) => {
    return request(`/api/comment/list?poiId=${poiId}`, 'GET');
  },

  addCommentPoi: (poiId: number, content: string) => {
    return request('/api/comment/add', 'POST', { poiId, content });
  },

  toggleFavorite: (scenicId: number) => {
    return request('/api/scenic/favorite', 'POST', { scenicId });
  },

  checkin: (scenicId: number) => {
    return request('/api/scenic/checkin', 'POST', { scenicId });
  },

  // Comment
  getComments: (scenicId: number) => {
    return request(`/api/comment/list?scenicId=${scenicId}`, 'GET');
  },

  addComment: (scenicId: number, content: string) => {
    return request('/api/comment/add', 'POST', { scenicId, content });
  },

  // User
  getUserInfo: () => {
    return request('/api/user/info', 'GET');
  },

  /** 用于确认 8080 上运行的是本项目最新后端（应返回 travel-service-backend-ok） */
  ping: () => {
    return request('/api/user/ping', 'GET');
  },

  userLogin: (openid: string, nickname?: string, avatar?: string) => {
    return request('/api/user/login', 'POST', { openid, nickname, avatar });
  },

  // 我的列表接口
  getUserCheckins: () => {
    return request('/api/user/checkins', 'GET');
  },

  getUserFavorites: () => {
    return request('/api/user/favorites', 'GET');
  },

  getUserComments: () => {
    return request('/api/user/comments', 'GET');
  },

  submitFeedback: (content: string) => {
    return request('/api/user/feedback', 'POST', { content });
  },

  getFeedbackPage: (page: number, size: number) => {
    return request(`/api/user/feedback/page?page=${page}&size=${size}`, 'GET');
  },

  getFeedbackDetail: (id: number) => {
    return request(`/api/user/feedback/${id}`, 'GET');
  },

  submitFeedbackSatisfy: (id: number) => {
    return request(`/api/user/feedback/${id}/satisfy`, 'POST');
  },

  submitFeedbackUnsatisfied: (id: number, note?: string) => {
    return request(`/api/user/feedback/${id}/unsatisfied`, 'POST', note ? { note } : {});
  },

  // ==================== AI 助手 ====================
  getQuickQuestions: () => {
    return request('/api/ai/quick-questions', 'GET');
  },

  askAI: (question: string, conversationId?: number) => {
    return request('/api/ai/ask', 'POST', { question, conversationId });
  },

  getConversations: (page = 1, size = 20) => {
    return request(`/api/ai/conversations?page=${page}&size=${size}`, 'GET');
  },

  getMessages: (conversationId: number, page = 1, size = 50) => {
    return request(`/api/ai/conversations/${conversationId}/messages?page=${page}&size=${size}`, 'GET');
  },

  archiveConversation: (conversationId: number) => {
    return request(`/api/ai/conversations/${conversationId}/archive`, 'POST');
  },

  submitAIFeedback: (messageId: number, feedback: number, text?: string) => {
    return request('/api/ai/feedback', 'POST', { messageId, feedback, text });
  },

  /** 详情页浏览上报（失败静默，不打断用户） */
  postPageView: (body: { targetType: string; targetId: number; clientTs?: number }) => {
    return silentPost('/api/user/page-view', body);
  },
};

function silentPost(url: string, data: any): Promise<any> {
  const userId = wx.getStorageSync('userId');
  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method: 'POST',
      data,
      header: {
        'Content-Type': 'application/json',
        'X-User-Id': userId ? String(userId) : '',
      },
      success: (res: any) => {
        const result = res.data;
        if (res.statusCode === 200 && result.code === 0) {
          resolve(result.data);
        } else {
          reject(result);
        }
      },
      fail: (err) => reject(err),
    });
  });
}

// Global request wrapper with auth
function request(url: string, method: 'GET' | 'POST' = 'GET', data?: any): Promise<any> {
  // 仅用本地 storage，避免退出登录后 globalData 未清空仍带上一位用户的 X-User-Id
  const userId = wx.getStorageSync('userId');

  return new Promise((resolve, reject) => {
    wx.request({
      url: BASE_URL + url,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'X-User-Id': userId ? String(userId) : ''
      },
      success: (res: any) => {
        const result = res.data;
        if (res.statusCode === 200 && result.code === 0) {
          resolve(result.data);
        } else {
          wx.showToast({
            title: result.message || '请求失败',
            icon: 'none'
          });
          reject(result);
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
}

export default api;
