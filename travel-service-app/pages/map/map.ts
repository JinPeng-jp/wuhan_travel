import api from '../../services/api';

/** 武汉市区大致中心 GCJ-02（无定位权限或失败时兜底） */
const DEFAULT_LAT = 30.5928;
const DEFAULT_LNG = 114.3055;
/** 超过此距离视为「不在武汉周边」，避免开发者工具/模拟定位把地图拉到国外 */
const MAX_KM_FROM_WUHAN_FOR_USER_CENTER = 320;

/** 与首页「玩转武汉」一致；热门精选单独一层（首页热门横滑） */
const MAP_PIN_BASE = '/assets/images/map-pins/';
const HOT_MARKER_BASE = 900_000_000;

const LAYER_DEFS = [
  { code: 'HOT', label: '热门景点', pin: `${MAP_PIN_BASE}pin-hot.png`, tint: '#e11d48', z: 92 },
  { code: 'SCENIC', label: '特色景点', pin: `${MAP_PIN_BASE}pin-scenic.png`, tint: '#059669', z: 90 },
  { code: 'HOTEL', label: '酒店民宿', pin: `${MAP_PIN_BASE}pin-hotel.png`, tint: '#4f46e5', z: 88 },
  { code: 'LIBRARY', label: '城市书房', pin: `${MAP_PIN_BASE}pin-library.png`, tint: '#d97706', z: 86 },
  { code: 'FOOD', label: '特色美食', pin: `${MAP_PIN_BASE}pin-food.png`, tint: '#dc2626', z: 84 },
  { code: 'SHOP', label: '购物休闲', pin: `${MAP_PIN_BASE}pin-shop.png`, tint: '#db2777', z: 82 },
  { code: 'MUSEUM', label: '文博场馆', pin: `${MAP_PIN_BASE}pin-museum.png`, tint: '#7c3aed', z: 80 },
  { code: 'PARK', label: '公园绿地', pin: `${MAP_PIN_BASE}pin-park.png`, tint: '#16a34a', z: 78 },
  { code: 'SHOW', label: '文艺演出', pin: `${MAP_PIN_BASE}pin-show.png`, tint: '#0891b2', z: 76 },
] as const;

type LayerCode = (typeof LAYER_DEFS)[number]['code'];

type LegendItem = { code: string; label: string; tint: string; count: number };

type MarkerSource = {
  layerCode: LayerCode;
  marker: WechatMiniprogram.MapMarker;
};

type MarkerRegistry = Record<number, { kind: 'poi' | 'scenic'; id: number }>;

function parseCoord(lat: unknown, lng: unknown): { lat: number; lng: number } | null {
  const la = Number(lat);
  const lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
  return { lat: la, lng: lo };
}

/** 球面距离（km），用于判断模拟器/异常定位是否在武汉周边 */
function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** 根据点位外包矩形估算中心与 scale（3–20，数值越大越近） */
function centerAndScaleFromPoints(pts: { latitude: number; longitude: number }[]): {
  latitude: number;
  longitude: number;
  scale: number;
} | null {
  if (!pts.length) return null;
  let minLat = 90;
  let maxLat = -90;
  let minLng = 180;
  let maxLng = -180;
  for (const p of pts) {
    minLat = Math.min(minLat, p.latitude);
    maxLat = Math.max(maxLat, p.latitude);
    minLng = Math.min(minLng, p.longitude);
    maxLng = Math.max(maxLng, p.longitude);
  }
  const latitude = (minLat + maxLat) / 2;
  const longitude = (minLng + maxLng) / 2;
  const latSpan = Math.max(0.0008, maxLat - minLat);
  const lngSpan = Math.max(0.0008, maxLng - minLng);
  const span = Math.max(latSpan, lngSpan * 0.85);
  let scale = 14;
  if (span > 0.04) scale = 13;
  if (span > 0.08) scale = 12;
  if (span > 0.15) scale = 11;
  if (span > 0.28) scale = 10;
  if (span > 0.45) scale = 9;
  if (span > 0.7) scale = 8;
  return { latitude, longitude, scale: Math.min(16, Math.max(8, scale)) };
}

function buildScopeLine(activeLayer: string, legend: LegendItem[], totalCount: number): string {
  if (activeLayer === 'ALL') {
    return `全部板块 · 共 ${totalCount} 处`;
  }
  const row = legend.find((x) => x.code === activeLayer);
  const n = row?.count ?? 0;
  return `${row?.label || ''} · ${n} 处`;
}

Page({
  _sources: [] as MarkerSource[],
  _registry: {} as MarkerRegistry,

  data: {
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    scale: 12,
    markers: [] as WechatMiniprogram.MapMarker[],
    legend: [] as LegendItem[],
    /** 单选：ALL 展示全部；否则仅展示对应品类 */
    activeLayer: 'ALL' as 'ALL' | LayerCode,
    scopeLine: '',
    locationOk: false,
    locationHint: '',
    loadingMap: true,
    mapHint: '',
    totalCount: 0,
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  onReady() {
    this.centerOnUserThenMarkers();
  },

  centerOnUserThenMarkers() {
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      highAccuracyExpireTime: 5000,
      success: (res) => {
        const d = distanceKm(res.latitude, res.longitude, DEFAULT_LAT, DEFAULT_LNG);
        if (d > MAX_KM_FROM_WUHAN_FOR_USER_CENTER) {
          this.setData({
            latitude: DEFAULT_LAT,
            longitude: DEFAULT_LNG,
            scale: 11,
            locationOk: false,
            locationHint:
              '当前定位不在武汉附近，已切换到武汉市区展示地标。若在开发者工具中，请在「模拟器 → 位置」改为武汉一带坐标。',
          });
        } else {
          this.setData({
            latitude: res.latitude,
            longitude: res.longitude,
            scale: 13,
            locationOk: true,
            locationHint: '',
          });
        }
        this.loadAllLayers();
      },
      fail: () => {
        this.setData({
          latitude: DEFAULT_LAT,
          longitude: DEFAULT_LNG,
          scale: 11,
          locationOk: false,
          locationHint:
            '未获取到定位，已为您定位武汉市区。开启定位后可从当前位置浏览周边；开发者工具请在「模拟器-位置」选择坐标。',
        });
        this.loadAllLayers();
      },
    });
  },

  async loadAllLayers() {
    this._sources = [];
    this._registry = {};
    this.setData({
      loadingMap: true,
      mapHint: '',
      markers: [],
      legend: [],
      totalCount: 0,
      activeLayer: 'ALL',
      scopeLine: '',
    });

    const poiCodes = LAYER_DEFS.filter((d) => d.code !== 'HOT').map((d) => d.code);

    try {
      const settled = await Promise.allSettled([
        api.getHotScenics(),
        ...poiCodes.map((code) => api.getPoiList(code)),
      ]);

      const hotResult = settled[0];
      const hotList =
        hotResult.status === 'fulfilled' && Array.isArray(hotResult.value) ? hotResult.value : [];

      const defByCode = Object.fromEntries(LAYER_DEFS.map((d) => [d.code, d]));

      for (const s of hotList) {
        const coord = parseCoord(s.latitude, s.longitude);
        if (!coord) continue;
        const sid = Number(s.id);
        if (!Number.isFinite(sid) || sid <= 0) continue;
        const mid = HOT_MARKER_BASE + sid;
        const def = defByCode.HOT;
        this._registry[mid] = { kind: 'scenic', id: sid };
        this._sources.push({
          layerCode: 'HOT',
          marker: {
            id: mid,
            latitude: coord.lat,
            longitude: coord.lng,
            width: 46,
            height: 56,
            iconPath: def.pin,
            anchor: { x: 0.5, y: 1 },
            title: String(s.name || ''),
            zIndex: def.z,
          },
        });
      }

      for (let i = 0; i < poiCodes.length; i++) {
        const code = poiCodes[i];
        const res = settled[i + 1];
        const list = res.status === 'fulfilled' && Array.isArray(res.value) ? res.value : [];
        const def = defByCode[code];
        if (!def) continue;
        for (const p of list) {
          const coord = parseCoord(p.latitude, p.longitude);
          if (!coord) continue;
          const pid = Number(p.id);
          if (!Number.isFinite(pid) || pid <= 0) continue;
          if (pid >= HOT_MARKER_BASE) continue;
          this._registry[pid] = { kind: 'poi', id: pid };
          this._sources.push({
            layerCode: code as LayerCode,
            marker: {
              id: pid,
              latitude: coord.lat,
              longitude: coord.lng,
              width: 46,
              height: 56,
              iconPath: def.pin,
              anchor: { x: 0.5, y: 1 },
              title: String(p.name || ''),
              zIndex: def.z,
            },
          });
        }
      }

      const totalCount = this._sources.length;
      if (!totalCount) {
        this.setData({
          loadingMap: false,
          mapHint: '暂无带坐标的地点数据，请确认后端已启动且数据已初始化。',
        });
        return;
      }

      const counts: Record<string, number> = {};
      for (const s of this._sources) {
        counts[s.layerCode] = (counts[s.layerCode] || 0) + 1;
      }
      const legend: LegendItem[] = [
        { code: 'ALL', label: '全部', tint: '#0f766e', count: totalCount },
        ...LAYER_DEFS.map((d) => ({
          code: d.code,
          label: d.label,
          tint: d.tint,
          count: counts[d.code] || 0,
        })),
      ];

      this.setData({ totalCount, legend });
      this.applyLayerFilter({ fit: true, layer: 'ALL' });
    } catch (e) {
      console.error(e);
      this.setData({
        loadingMap: false,
        mapHint: '加载地图数据失败，请检查网络与后端服务。',
      });
    }
  },

  /** 将视野缩放到包含所有点（延迟调用避免 map 未就绪时无效） */
  scheduleIncludePoints(points: { latitude: number; longitude: number }[]) {
    if (!points.length) return;
    const run = (delay: number) => {
      setTimeout(() => {
        try {
          const ctx = wx.createMapContext('mainMap', this);
          ctx.includePoints({
            points,
            padding: [72, 72, 72, 220],
          });
        } catch (err) {
          console.warn('includePoints', err);
        }
      }, delay);
    };
    run(80);
    run(420);
  },

  applyLayerFilter(opts?: { fit?: boolean; layer?: 'ALL' | LayerCode }) {
    const al = opts?.layer !== undefined ? opts.layer : this.data.activeLayer;
    const markers = this._sources
      .filter((s) => al === 'ALL' || s.layerCode === al)
      .map((s) => s.marker);
    const includePoints = markers.map((m) => ({
      latitude: m.latitude,
      longitude: m.longitude,
    }));
    const scopeLine = buildScopeLine(al, this.data.legend, this.data.totalCount);
    const patch: Record<string, unknown> = { markers, loadingMap: false, scopeLine };
    if (opts?.layer !== undefined) {
      patch.activeLayer = opts.layer;
    }
    const bounds = opts?.fit && includePoints.length ? centerAndScaleFromPoints(includePoints) : null;
    if (bounds) {
      patch.latitude = bounds.latitude;
      patch.longitude = bounds.longitude;
      patch.scale = bounds.scale;
    }
    this.setData(patch, () => {
      if (opts?.fit && includePoints.length) {
        wx.nextTick(() => this.scheduleIncludePoints(includePoints));
      }
    });
  },

  onLegendTap(e: WechatMiniprogram.TouchEvent) {
    const code = (e.currentTarget?.dataset?.code as string) || '';
    if (!code) return;
    const okAll = code === 'ALL';
    const okLayer = LAYER_DEFS.some((d) => d.code === code);
    if (!okAll && !okLayer) return;
    this.applyLayerFilter({ fit: true, layer: code as 'ALL' | LayerCode });
  },

  onFitAllTap() {
    const pts = (this.data.markers || []).map((m) => ({
      latitude: m.latitude,
      longitude: m.longitude,
    }));
    if (!pts.length) return;
    const b = centerAndScaleFromPoints(pts);
    if (b) {
      this.setData({ latitude: b.latitude, longitude: b.longitude, scale: b.scale }, () => {
        this.scheduleIncludePoints(pts);
      });
    } else {
      this.scheduleIncludePoints(pts);
    }
  },

  onMarkerTap(e: WechatMiniprogram.MarkerTap) {
    const mid = Number(e?.detail?.markerId);
    if (!Number.isFinite(mid)) return;
    const reg = this._registry[mid];
    if (!reg) return;
    if (reg.kind === 'poi') {
      wx.navigateTo({ url: `/pages/poi-detail/poi-detail?id=${reg.id}` });
      return;
    }
    wx.navigateTo({ url: `/pages/scenic-detail/scenic-detail?id=${reg.id}` });
  },
});
