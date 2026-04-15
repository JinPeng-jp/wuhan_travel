// index.ts - Home page logic for Wuhan Travel Mini Program
import api from '../../services/api';

Page({
  data: {
    banners: [] as any[],
    hotScenics: [] as any[],
    loading: false,
    /** 首次 loadHomeData 完成后再在 onShow 里刷新热门列表，避免与 onLoad 重复请求且防止竞态 */
    homeReady: false
  },

  onLoad() {
    this.loadHomeData();
  },

  onShow() {
    // 设置 TabBar 选中状态
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    // 从景点详情返回、从「我的」切回首页时，重新拉取热门景点以更新收藏数等
    if (this.data.homeReady) {
      this.refreshHotScenicsOnly();
    }
  },

  /** 仅刷新热门列表（轻量），用于保持与详情页收藏操作一致 */
  async refreshHotScenicsOnly() {
    try {
      const hotScenics = await api.getHotScenics();
      this.setData({ hotScenics: hotScenics || [] });
    } catch (e) {
      console.error('refresh hot scenics failed', e);
    }
  },

  async loadHomeData() {
    this.setData({ loading: true });
    try {
      const [banners, hotScenics] = await Promise.all([
        api.getBanners(),
        api.getHotScenics()
      ]);
      
      console.log('热门景点数据:', hotScenics); // 调试输出
      
      // 检查字段是否正确
      if (hotScenics && hotScenics.length > 0) {
        console.log('第一个景点字段:', {
          name: hotScenics[0].name,
          shortIntro: hotScenics[0].shortIntro,
          shortAddress: hotScenics[0].shortAddress,
          short_intro: hotScenics[0].short_intro,
          short_address: hotScenics[0].short_address
        });
      }
      
      this.setData({
        banners: banners || [],
        hotScenics: hotScenics || [],
        homeReady: true
      });
    } catch (error) {
      console.error('Failed to load home data:', error);
      wx.showToast({ title: '加载失败，请下拉刷新', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  navigateToDetail(e: any) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/scenic-detail/scenic-detail?id=${id}`
    });
  },

  onBannerTap(e: any) {
    const id = e.currentTarget.dataset.id;
    if (id) {
      wx.navigateTo({
        url: `/pages/scenic-detail/scenic-detail?id=${id}`
      });
    }
  }
});
