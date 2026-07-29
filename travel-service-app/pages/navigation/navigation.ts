import { copyNavigationTarget, isWechatDevtools, isValidNavigationTarget, type NavigationTarget } from '../../utils/navigation';

type MapMarker = {
  id: number;
  latitude: number;
  longitude: number;
  title?: string;
  width?: number;
  height?: number;
};

Page({
  data: {
    target: null as NavigationTarget | null,
    latitude: 30.5928,
    longitude: 114.3055,
    scale: 16,
    markers: [] as MapMarker[],
    isDevtools: false,
  },

  onLoad(query: Record<string, string | undefined>) {
    const latitude = Number(query.latitude);
    const longitude = Number(query.longitude);
    const scale = Number(query.scale) || 16;
    const target: NavigationTarget = {
      latitude,
      longitude,
      name: decodeURIComponent(query.name || '目的地'),
      address: decodeURIComponent(query.address || ''),
      scale,
    };

    if (!isValidNavigationTarget(target)) {
      wx.showToast({ title: '坐标无效', icon: 'none' });
      return;
    }

    this.setData({
      target,
      latitude,
      longitude,
      scale,
      isDevtools: isWechatDevtools(),
      markers: [
        {
          id: 1,
          latitude,
          longitude,
          title: target.name,
          width: 34,
          height: 34,
        },
      ],
    });
  },

  copyTarget() {
    const target = this.data.target;
    if (!target) return;
    copyNavigationTarget(target);
  },

  openNativeNavigation() {
    const target = this.data.target;
    if (!target) return;

    if (this.data.isDevtools) {
      copyNavigationTarget(target);
      wx.showModal({
        title: '开发者工具限制',
        content: 'Windows 开发者工具无法打开 qqmap:// 路线协议。请用真机预览测试完整导航。',
        showCancel: false,
      });
      return;
    }

    wx.openLocation({
      latitude: target.latitude,
      longitude: target.longitude,
      name: target.name,
      address: target.address || '',
      scale: target.scale || 16,
      fail: () => {
        copyNavigationTarget(target);
      },
    });
  },
});
