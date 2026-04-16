import api from '../../services/api';

/** 武汉市区大致中心 GCJ-02（无定位权限或失败时兜底） */
const DEFAULT_LAT = 30.5928;
const DEFAULT_LNG = 114.3055;

Page({
  data: {
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    scale: 14,
    markers: [] as any[],
    locationOk: false,
    locationHint: '',
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  onReady() {
    this.centerOnUserThenMarkers();
  },

  /** 以真实定位为地图中心；失败则保持武汉中心并提示 */
  centerOnUserThenMarkers() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      highAccuracyExpireTime: 5000,
      success: (res) => {
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude,
          scale: 14,
          locationOk: true,
          locationHint: '',
        });
        this.loadMarkersHint();
      },
      fail: () => {
        this.setData({
          locationOk: false,
          locationHint: '未获取到定位，已显示武汉市区。请在系统与微信中开启定位权限；开发者工具请在「模拟器-位置」选择坐标。',
        });
        this.loadMarkersHint();
      },
    });
  },

  async loadMarkersHint() {
    try {
      const list = await api.getHotScenics();
      if (!list || !list.length) return;
      // 后端暂无经纬度：仅提示；有坐标后可在此组装 markers
      const markers = (list as any[])
        .filter((s) => s.latitude != null && s.longitude != null)
        .slice(0, 20)
        .map((s: any, i: number) => ({
          id: i + 1,
          latitude: Number(s.latitude),
          longitude: Number(s.longitude),
          width: 28,
          height: 36,
          title: s.name,
        }));
      if (markers.length) {
        this.setData({ markers });
      }
    } catch {
      /* ignore */
    }
  },

  onMarkerTap() {
    wx.showToast({ title: '详情开发中', icon: 'none' });
  },
});
