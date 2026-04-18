// my-list.ts - 美观列表页面（调用真实后端接口）
import api from '../../services/api';
import { formatDisplayTime } from '../../utils/datetime';
import { resolveMediaUrl } from '../../utils/media';
import { categoryCodesInDisplayOrder } from '../../utils/poiCategoryUi';
import { buildMyListSections, type MyListSection } from '../../utils/myListSections';

const STORAGE_WX_LOGIN = 'wxProfileLogin';

Page({
  data: {
    type: '',
    title: '',
    list: [] as any[],
    sections: [] as MyListSection[],
  },

  onLoad(query: any) {
    if (wx.getStorageSync(STORAGE_WX_LOGIN) !== true) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          const stack = getCurrentPages();
          if (stack.length > 1) {
            wx.navigateBack({ delta: 1 });
          } else {
            wx.switchTab({ url: '/pages/user/user' });
          }
        },
      });
      return;
    }

    const type = query.type || 'checkin';
    this.setData({ type });

    let title = '我的列表';
    if (type === 'checkin') title = '我的打卡';
    else if (type === 'favorite') title = '我的收藏';
    else if (type === 'comment') title = '我的评论';

    this.setData({ title });

    this.loadList(type);
  },

  async loadList(type: string) {
    try {
      let list: any[] = [];
      
      // 调用真实后端接口获取当前用户数据
      if (type === 'checkin') {
        list = await api.getUserCheckins() || [];
      } else if (type === 'favorite') {
        list = await api.getUserFavorites() || [];
      } else if (type === 'comment') {
        list = await api.getUserComments() || [];
      }

      list = (list || []).map((item: any) => {
        const base: any = item.avatar ? { ...item, avatar: resolveMediaUrl(item.avatar) } : { ...item };
        base.displayCreateTime = formatDisplayTime(item.createTime);
        if (type === 'comment' && item.officialReplyTime) {
          base.displayOfficialReplyTime = formatDisplayTime(item.officialReplyTime);
        }
        const rawTitle = String(item.scenicName || item.name || '').trim();
        base.displayTitle =
          rawTitle || (type === 'comment' ? '评论' : '地点待补充');
        return base;
      });

      let catOrder: string[] | undefined;
      try {
        const cats = await api.getPoiCategories();
        catOrder = categoryCodesInDisplayOrder(Array.isArray(cats) ? cats : []);
      } catch {
        catOrder = undefined;
      }
      const sections = buildMyListSections(list, type, catOrder);
      this.setData({ list, sections });
    } catch (err: any) {
      console.error('获取列表失败:', err);
      const is404 = err && (err.status === 404 || String(err).includes('404'));
      wx.showModal({
        title: is404 ? '接口 404' : '加载失败',
        content: is404
          ? '当前 8080 上的服务很可能不是本项目的最新后端（旧进程或其它程序）。请停止占用 8080 的进程后，在 travel-service-backend 目录执行 mvn spring-boot:run 重新启动，并在浏览器访问 http://localhost:8080/api/user/ping 应看到 code:0 且 data 为 travel-service-backend-ok。'
          : '请确认后端已启动且网络正常。',
        showCancel: false
      });
    }
  }
});
