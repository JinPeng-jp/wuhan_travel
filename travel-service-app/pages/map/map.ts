import api from '../../services/api';
import { buildMapLayerDefsFromCategories, type MapLayerDef } from '../../utils/poiCategoryUi';

/** 武汉市区大致中心 GCJ-02（无定位权限或失败时兜底） */
const DEFAULT_LAT = 30.5928;
const DEFAULT_LNG = 114.3055;
/**
 * 本页 POI 均为武汉都市圈；过滤经纬度异常点（如 0,0、缺省被解析成 0、符号错误导致跨半球），
 * 否则 includePoints / 外包矩形中心会把地图拉到印度洋一带。
 */
const WUHAN_TOUR_BOUNDS = { minLat: 29.85, maxLat: 31.75, minLng: 112.85, maxLng: 115.5 };
/** 外包矩形跨度超过该值（约 55km 量级）时不再信任「算出来的 scale」，改用市区兜底，避免异常点 */
const MAX_FIT_SPAN_DEG = 0.52;
/** 开发者工具里 wx.getLocation 常返回广州等默认模拟点；距武汉超过此距离则忽略，避免「玩转武汉」一打开却在广州 */
const DEVTOOLS_FAR_FROM_WUHAN_KM = 90;

/** 热门精选单独一层（首页热门横滑）；其余图层顺序与后台标签 sort_order 一致 */
const HOT_MARKER_BASE = 900_000_000;

type LegendItem = { code: string; label: string; tint: string; count: number };

type MapMarker = {
  id: number;
  latitude: number;
  longitude: number;
  iconPath?: string;
  title?: string;
  width?: number;
  height?: number;
  zIndex?: number;
  anchor?: { x: number; y: number };
  callout?: Record<string, unknown>;
  label?: Record<string, unknown>;
};

type MarkerSource = {
  layerCode: string;
  marker: MapMarker;
};

type MarkerRegistry = Record<number, { kind: 'poi' | 'scenic'; id: number }>;

function parseCoord(lat: unknown, lng: unknown): { lat: number; lng: number } | null {
  const la = Number(lat);
  const lo = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (Math.abs(la) > 90 || Math.abs(lo) > 180) return null;
  if (Math.abs(la) < 1e-6 && Math.abs(lo) < 1e-6) return null;
  return { lat: la, lng: lo };
}

/** wx.getLocation 成功回调里的数值是否为可用真实坐标（异常则走武汉兜底） */
function isValidGpsSample(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
  if (Math.abs(lat) < 1e-5 && Math.abs(lng) < 1e-5) return false;
  return true;
}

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

function isWechatDevtools(): boolean {
  try {
    return wx.getSystemInfoSync().platform === 'devtools';
  } catch {
    return false;
  }
}

type AcquireLocationFail = 'permission' | 'gps_fail' | 'invalid_coord' | 'devtools_far';

function isWuhanTourCoord(lat: number, lng: number): boolean {
  return (
    lat >= WUHAN_TOUR_BOUNDS.minLat &&
    lat <= WUHAN_TOUR_BOUNDS.maxLat &&
    lng >= WUHAN_TOUR_BOUNDS.minLng &&
    lng <= WUHAN_TOUR_BOUNDS.maxLng
  );
}

/** 兼容接口 camelCase / 少数 snake_case */
function parseTourPoiCoord(record: { latitude?: unknown; longitude?: unknown; lat?: unknown; lng?: unknown }): {
  lat: number;
  lng: number;
} | null {
  const r = record as Record<string, unknown>;
  const lat = r.latitude ?? r.lat;
  const lng = r.longitude ?? r.lng;
  const p = parseCoord(lat, lng);
  if (!p || !isWuhanTourCoord(p.lat, p.lng)) return null;
  return p;
}

function filterPointsForMapFit(pts: { latitude: number; longitude: number }[]): {
  latitude: number;
  longitude: number;
}[] {
  const f = pts.filter((p) => isWuhanTourCoord(p.latitude, p.longitude));
  return f.length ? f : [{ latitude: DEFAULT_LAT, longitude: DEFAULT_LNG }];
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
  if (span > MAX_FIT_SPAN_DEG) {
    return { latitude: DEFAULT_LAT, longitude: DEFAULT_LNG, scale: 11 };
  }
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
  /** 与后台启用标签顺序一致（含 HOT 首层） */
  _layerDefs: [] as MapLayerDef[],
  /** 同步写入，避免 setData 异步导致 load 末尾误判「是否已有用户坐标」 */
  _userGeo: null as { lat: number; lng: number } | null,
  _layersLoaded: false,

  data: {
    latitude: DEFAULT_LAT,
    longitude: DEFAULT_LNG,
    scale: 12,
    markers: [] as MapMarker[],
    legend: [] as LegendItem[],
    /** 单选：ALL 展示全部；否则仅展示对应品类 */
    activeLayer: 'ALL' as string,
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
    if (this._layersLoaded) {
      this.refreshUserLocationOnMap();
    }
  },

  async ensureLayerDefs() {
    try {
      const cats = await api.getPoiCategories();
      this._layerDefs = buildMapLayerDefsFromCategories(Array.isArray(cats) ? cats : []);
    } catch (e) {
      console.warn('getPoiCategories', e);
      this._layerDefs = buildMapLayerDefsFromCategories([]);
    }
    if (!this._layerDefs.length) {
      this._layerDefs = buildMapLayerDefsFromCategories([]);
    }
  },

  onReady() {
    this.ensureLayerDefs().then(() => this.centerOnUserThenMarkers());
  },

  /** 隐私协议通过后，再申请系统定位权限并 getLocation */
  _runWithPrivacyGate(next: () => void) {
    const anyWx = wx as any;
    if (typeof anyWx.getPrivacySetting !== 'function') {
      next();
      return;
    }
    anyWx.getPrivacySetting({
      success: (res: { needAuthorization?: boolean }) => {
        if (res.needAuthorization && typeof anyWx.requirePrivacyAuthorize === 'function') {
          anyWx.requirePrivacyAuthorize({
            success: () => next(),
            fail: () => next(),
          });
        } else {
          next();
        }
      },
      fail: () => next(),
    });
  },

  /**
   * ① 依次走：隐私协议（若基础库支持）→ 查询 / 申请 scope.userLocation → wx.getLocation
   * ② 失败或非法坐标 → gps 为 null；真机仍用真实经纬度，开发者工具若落在广州等默认点且离武汉过远则忽略（避免误显示广州）
   */
  tryAcquireRealLocation(
    done: (gps: { lat: number; lng: number } | null, fail?: AcquireLocationFail) => void,
  ) {
    const finish = (gps: { lat: number; lng: number } | null, fail?: AcquireLocationFail) => {
      try {
        done(gps, fail);
      } catch (e) {
        console.error('tryAcquireRealLocation callback', e);
      }
    };

    const readGps = () => {
      wx.getLocation({
        type: 'gcj02',
        isHighAccuracy: true,
        highAccuracyExpireTime: 10000,
        success: (res) => {
          if (!isValidGpsSample(res.latitude, res.longitude)) {
            console.warn('getLocation invalid sample', res.latitude, res.longitude);
            finish(null, 'invalid_coord');
            return;
          }
          if (isWechatDevtools()) {
            const d = distanceKm(res.latitude, res.longitude, DEFAULT_LAT, DEFAULT_LNG);
            if (d > DEVTOOLS_FAR_FROM_WUHAN_KM) {
              console.info(
                '[map] devtools getLocation far from Wuhan (often default e.g. Guangzhou), ignored km=',
                Math.round(d),
              );
              finish(null, 'devtools_far');
              return;
            }
          }
          finish({ lat: res.latitude, lng: res.longitude });
        },
        fail: (err) => {
          console.warn('getLocation fail', err);
          finish(null, 'gps_fail');
        },
      });
    };

    const afterPrivacy = () => {
      wx.getSetting({
        success: (s) => {
          const loc = s.authSetting['scope.userLocation'];
          if (loc === false) {
            finish(null, 'permission');
            return;
          }
          if (loc === true) {
            readGps();
            return;
          }
          wx.authorize({
            scope: 'scope.userLocation',
            success: () => readGps(),
            fail: () => finish(null, 'permission'),
          });
        },
        fail: () => readGps(),
      });
    };

    this._runWithPrivacyGate(afterPrivacy);
  },

  _hintForLocationFail(fail?: AcquireLocationFail): string {
    if (fail === 'devtools_far') {
      return '';
    }
    if (fail === 'permission') {
      return '未获得定位权限，地图中心已设为武汉。可在右上角「···」→「设置」中开启位置信息。';
    }
    return '未获取到当前位置，地图中心已设为武汉。请在系统与小程序中允许定位；开发者工具请在「模拟器 → 位置」选择坐标。';
  },

  /** 回到地图页：再尝试 ①；失败则 ② 武汉中心（与首次进入策略一致） */
  refreshUserLocationOnMap() {
    this.tryAcquireRealLocation((gps, fail) => {
      if (gps) {
        this._userGeo = gps;
        this.setData({
          latitude: gps.lat,
          longitude: gps.lng,
          scale: 14,
          locationOk: true,
          locationHint: '',
        });
      } else {
        this._userGeo = null;
        this.setData({
          latitude: DEFAULT_LAT,
          longitude: DEFAULT_LNG,
          scale: 11,
          locationOk: false,
          locationHint: this._hintForLocationFail(fail),
        });
      }
    });
  },

  centerOnUserThenMarkers() {
    this._layersLoaded = false;
    this.tryAcquireRealLocation((gps, fail) => {
      if (gps) {
        this._userGeo = gps;
        this.setData({
          latitude: gps.lat,
          longitude: gps.lng,
          scale: 14,
          locationOk: true,
          locationHint: '',
        });
      } else {
        this._userGeo = null;
        this.setData({
          latitude: DEFAULT_LAT,
          longitude: DEFAULT_LNG,
          scale: 11,
          locationOk: false,
          locationHint: this._hintForLocationFail(fail),
        });
      }
      this.loadAllLayers();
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

    const layerDefs = this._layerDefs.length ? this._layerDefs : buildMapLayerDefsFromCategories([]);
    const poiCodes = layerDefs.filter((d) => d.code !== 'HOT').map((d) => d.code);

    try {
      const settled = await Promise.allSettled([
        api.getHomeHotRecommend(),
        ...poiCodes.map((code) => api.getPoiList(code)),
      ]);

      const hotResult = settled[0];
      const hotList =
        hotResult.status === 'fulfilled' && Array.isArray(hotResult.value) ? hotResult.value : [];

      const defByCode = Object.fromEntries(layerDefs.map((d) => [d.code, d]));

      for (const s of hotList) {
        const coord = parseTourPoiCoord(s);
        if (!coord) continue;
        const r = s as Record<string, unknown>;
        const pid = Number(r.poiId ?? r.poi_id ?? r.id);
        if (!Number.isFinite(pid) || pid <= 0) continue;
        const mid = HOT_MARKER_BASE + pid;
        const def = defByCode.HOT;
        this._registry[mid] = { kind: 'poi', id: pid };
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
          const coord = parseTourPoiCoord(p);
          if (!coord) continue;
          const pid = Number(p.id);
          if (!Number.isFinite(pid) || pid <= 0) continue;
          if (pid >= HOT_MARKER_BASE) continue;
          this._registry[pid] = { kind: 'poi', id: pid };
          this._sources.push({
            layerCode: code,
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
        ...layerDefs.map((d) => ({
          code: d.code,
          label: d.label,
          tint: d.tint,
          count: counts[d.code] || 0,
        })),
      ];

      this.setData({ totalCount, legend });
      this._layersLoaded = true;
      // 有实时定位时不自动「全景点 fit」，避免视野从用户位置跳到武汉；无定位则 fit 市区 POI
      this.applyLayerFilter({ fit: !this._userGeo, layer: 'ALL' });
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
    const safe = filterPointsForMapFit(points);
    const run = (delay: number) => {
      setTimeout(() => {
        try {
          const ctx = wx.createMapContext('mainMap', this);
          ctx.includePoints({
            points: safe,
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

  applyLayerFilter(opts?: { fit?: boolean; layer?: string }) {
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
    const fitPts = opts?.fit && includePoints.length ? filterPointsForMapFit(includePoints) : [];
    const bounds = opts?.fit && fitPts.length ? centerAndScaleFromPoints(fitPts) : null;
    if (bounds) {
      patch.latitude = bounds.latitude;
      patch.longitude = bounds.longitude;
      patch.scale = bounds.scale;
    }
    this.setData(patch, () => {
      if (opts?.fit && fitPts.length) {
        wx.nextTick(() => this.scheduleIncludePoints(fitPts));
      }
    });
  },

  onLegendTap(e: WechatMiniprogram.TouchEvent) {
    const code = (e.currentTarget?.dataset?.code as string) || '';
    if (!code) return;
    const okAll = code === 'ALL';
    const defs = this._layerDefs.length ? this._layerDefs : buildMapLayerDefsFromCategories([]);
    const okLayer = defs.some((d) => d.code === code);
    if (!okAll && !okLayer) return;
    this.applyLayerFilter({ fit: true, layer: code });
  },

  onFitAllTap() {
    const pts = filterPointsForMapFit(
      (this.data.markers || []).map((m) => ({
        latitude: m.latitude,
        longitude: m.longitude,
      })),
    );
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
