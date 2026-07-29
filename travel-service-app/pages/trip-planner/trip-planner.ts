import api from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import { buildPoiImageUrls } from '../../utils/poiMedia';
import { buildScenicDetailImageUrls, normalizeHotScenicCover } from '../../utils/scenicMedia';
import { openNavigation } from '../../utils/navigation';

type DurationKey = 'HALF' | 'ONE' | 'TWO';
type ThemeKey = 'CLASSIC' | 'FOOD' | 'FAMILY' | 'PHOTO' | 'RELAX';
type StopKind = 'SCENIC' | 'POI';

type Destination = {
  key: string;
  id: number;
  kind: StopKind;
  categoryCode: string;
  name: string;
  desc: string;
  location: string;
  cover: string;
  latitude?: number;
  longitude?: number;
  url: string;
};

type PlanStop = Destination & {
  timeLabel: string;
  stayHint: string;
};

type PlanDay = {
  day: number;
  title: string;
  summary: string;
  stops: PlanStop[];
};

const AI_PENDING_QUESTION_KEY = 'aiPendingQuestion';
const LAST_TRIP_PLAN_KEY = 'lastTripPlan';
const FALLBACK_POI_CODES = ['HOTEL', 'LIBRARY', 'FOOD', 'SHOP', 'MUSEUM', 'PARK', 'SHOW'];

const durationOptions = [
  { key: 'HALF', label: '半日', days: 1, slots: ['下午', '傍晚', '晚上'] },
  { key: 'ONE', label: '一日', days: 1, slots: ['上午', '午餐', '下午', '晚上'] },
  { key: 'TWO', label: '两日', days: 2, slots: ['上午', '午餐', '下午', '晚上'] },
];

const themeOptions = [
  { key: 'CLASSIC', label: '经典初游', codes: ['SCENIC', 'MUSEUM', 'PARK', 'FOOD', 'SHOW'] },
  { key: 'FOOD', label: '美食打卡', codes: ['FOOD', 'SHOP', 'SCENIC', 'PARK'] },
  { key: 'FAMILY', label: '亲子轻松', codes: ['PARK', 'MUSEUM', 'LIBRARY', 'SCENIC', 'FOOD'] },
  { key: 'PHOTO', label: '拍照出片', codes: ['SCENIC', 'PARK', 'SHOP', 'SHOW', 'FOOD'] },
  { key: 'RELAX', label: '慢游休闲', codes: ['PARK', 'LIBRARY', 'SHOP', 'FOOD', 'SCENIC'] },
];

function safeText(v: unknown): string {
  return String(v ?? '').trim();
}

function numberId(v: unknown): number {
  const id = Number(v);
  return Number.isFinite(id) ? id : 0;
}

function shorten(v: unknown, max = 54): string {
  const text = safeText(v).replace(/\s+/g, ' ');
  return text.length > max ? text.slice(0, max) + '...' : text;
}

function coord(v: unknown): number | undefined {
  const n = Number(v);
  return Number.isFinite(n) && Math.abs(n) > 1e-6 ? n : undefined;
}

function durationMeta(key: DurationKey) {
  return durationOptions.find((x) => x.key === key) || durationOptions[1];
}

function themeMeta(key: ThemeKey) {
  return themeOptions.find((x) => x.key === key) || themeOptions[0];
}

function mapPoi(raw: any, fallbackCode = 'POI'): Destination | null {
  const id = numberId(raw.poiId ?? raw.poi_id ?? raw.id);
  const name = safeText(raw.name);
  if (!id || !name) return null;
  const images = buildPoiImageUrls(raw);
  const categoryCode = safeText(raw.categoryCode || raw.category_code || fallbackCode).toUpperCase() || 'POI';
  return {
    key: `POI:${id}`,
    id,
    kind: 'POI',
    categoryCode,
    name,
    desc: shorten(raw.shortIntro || raw.short_intro || raw.description || raw.location || raw.shortAddress),
    location: safeText(raw.location || raw.shortAddress || raw.short_address),
    cover: images[0] || resolveMediaUrl(raw.coverImage || raw.cover_image),
    latitude: coord(raw.latitude ?? raw.lat),
    longitude: coord(raw.longitude ?? raw.lng),
    url: `/pages/poi-detail/poi-detail?id=${id}`,
  };
}

function mapScenic(raw: any): Destination | null {
  const id = numberId(raw.id);
  const name = safeText(raw.name);
  if (!id || !name) return null;
  const images = buildScenicDetailImageUrls(raw);
  return {
    key: `SCENIC:${id}`,
    id,
    kind: 'SCENIC',
    categoryCode: 'SCENIC',
    name,
    desc: shorten(raw.shortIntro || raw.short_intro || raw.description || raw.location),
    location: safeText(raw.location),
    cover: images[0] || normalizeHotScenicCover(raw),
    latitude: coord(raw.latitude ?? raw.lat),
    longitude: coord(raw.longitude ?? raw.lng),
    url: `/pages/scenic-detail/scenic-detail?id=${id}`,
  };
}

function uniqueDestinations(items: Destination[]): Destination[] {
  const seen = new Set<string>();
  const out: Destination[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.key)) continue;
    seen.add(item.key);
    out.push(item);
  }
  return out;
}

function stayHintFor(slot: string, item: Destination): string {
  if (slot === '午餐') return item.categoryCode === 'FOOD' ? '建议 60-90 分钟' : '附近用餐 60 分钟';
  if (slot === '晚上') return item.categoryCode === 'SHOW' || item.categoryCode === 'SHOP' ? '建议 1.5-2 小时' : '建议 1-1.5 小时';
  if (item.kind === 'SCENIC') return '建议 2-3 小时';
  return '建议 1-2 小时';
}

Page({
  _destinations: [] as Destination[],

  data: {
    duration: 'ONE' as DurationKey,
    theme: 'CLASSIC' as ThemeKey,
    durationOptions,
    themeOptions,
    planDays: [] as PlanDay[],
    loading: false,
    loaded: false,
    savedAt: '',
  },

  onLoad() {
    this.loadSources();
  },

  async loadSources() {
    this.setData({ loading: true });
    try {
      const cats = await api.getPoiCategories().catch(() => []);
      const categoryCodes = Array.isArray(cats)
        ? cats
            .map((c: any) => safeText(c.code).toUpperCase())
            .filter((code: string) => code && code !== 'SCENIC')
        : [];
      const poiCodes = categoryCodes.length ? categoryCodes : FALLBACK_POI_CODES;
      const poiTasks = poiCodes.map((code) =>
        api.getPoiList(code)
          .then((rows) => ({ code, rows: Array.isArray(rows) ? rows : [] }))
          .catch(() => ({ code, rows: [] })),
      );
      const [homeHot, scenics, poiGroups] = await Promise.all([
        api.getHomeHotRecommend().catch(() => []),
        api.getHotScenics().catch(() => []),
        Promise.all(poiTasks),
      ]);

      const items: Destination[] = [];
      for (const row of Array.isArray(homeHot) ? homeHot : []) {
        const item = mapPoi(row);
        if (item) items.push(item);
      }
      for (const row of Array.isArray(scenics) ? scenics : []) {
        const item = mapScenic(row);
        if (item) items.push(item);
      }
      for (const group of poiGroups) {
        for (const row of group.rows) {
          const item = mapPoi(row, group.code);
          if (item) items.push(item);
        }
      }
      this._destinations = uniqueDestinations(items);
      this.rebuildPlan();
    } catch (e) {
      console.error('load trip planner sources', e);
      wx.showToast({ title: '行程数据加载失败', icon: 'none' });
    } finally {
      this.setData({ loading: false, loaded: true });
    }
  },

  rebuildPlan() {
    const duration = durationMeta(this.data.duration);
    const theme = themeMeta(this.data.theme);
    const used = new Set<string>();
    const planDays: PlanDay[] = [];
    for (let day = 1; day <= duration.days; day += 1) {
      const stops = duration.slots
        .map((slot) => this.pickStop(slot, theme.codes, used))
        .filter((item): item is PlanStop => !!item);
      planDays.push({
        day,
        title: duration.days > 1 ? `第 ${day} 天` : duration.label,
        summary: stops.map((x) => x.name).join(' → '),
        stops,
      });
    }
    this.setData({ planDays });
  },

  pickStop(slot: string, themeCodes: string[], used: Set<string>): PlanStop | null {
    const preferred = this.codesForSlot(slot, themeCodes);
    const candidates = this._destinations
      .filter((item) => !used.has(item.key))
      .sort((a, b) => this.scoreDestination(b, preferred) - this.scoreDestination(a, preferred));
    const picked = candidates[0] || this._destinations.find((item) => !used.has(item.key));
    if (!picked) return null;
    used.add(picked.key);
    return {
      ...picked,
      timeLabel: slot,
      stayHint: stayHintFor(slot, picked),
    };
  },

  codesForSlot(slot: string, themeCodes: string[]): string[] {
    if (slot === '午餐') return ['FOOD', ...themeCodes];
    if (slot === '晚上') return ['SHOW', 'SHOP', 'FOOD', ...themeCodes];
    if (slot === '上午') return ['SCENIC', 'PARK', 'MUSEUM', ...themeCodes];
    return [...themeCodes, 'SCENIC', 'PARK', 'MUSEUM', 'SHOP'];
  },

  scoreDestination(item: Destination, preferredCodes: string[]): number {
    const codeIndex = preferredCodes.indexOf(item.categoryCode);
    const kindBonus = item.kind === 'SCENIC' && preferredCodes.includes('SCENIC') ? 6 : 0;
    const imageBonus = item.cover ? 1 : 0;
    return (codeIndex >= 0 ? 40 - codeIndex * 3 : 1) + kindBonus + imageBonus;
  },

  onDurationTap(e: any) {
    const key = safeText(e.currentTarget.dataset.key) as DurationKey;
    if (!key || key === this.data.duration) return;
    this.setData({ duration: key });
    this.rebuildPlan();
  },

  onThemeTap(e: any) {
    const key = safeText(e.currentTarget.dataset.key) as ThemeKey;
    if (!key || key === this.data.theme) return;
    this.setData({ theme: key });
    this.rebuildPlan();
  },

  regeneratePlan() {
    if (!this._destinations.length && !this.data.loading) {
      this.loadSources();
      return;
    }
    this._destinations = [...this._destinations.slice(1), ...this._destinations.slice(0, 1)];
    this.rebuildPlan();
  },

  openStop(e: any) {
    const url = safeText(e.currentTarget.dataset.url);
    if (url) wx.navigateTo({ url });
  },

  openStopMap(e: any) {
    const key = safeText(e.currentTarget.dataset.key);
    const item = this._destinations.find((x) => x.key === key);
    if (!item || item.latitude == null || item.longitude == null) {
      wx.showToast({ title: '暂无精确坐标', icon: 'none' });
      return;
    }
    openNavigation({
      latitude: item.latitude,
      longitude: item.longitude,
      name: item.name,
      address: item.location,
      scale: 16,
    });
  },

  savePlan() {
    const payload = {
      duration: this.data.duration,
      theme: this.data.theme,
      planDays: this.data.planDays,
      savedAt: Date.now(),
    };
    wx.setStorageSync(LAST_TRIP_PLAN_KEY, payload);
    this.setData({ savedAt: '已保存最近一次方案' });
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  askAI() {
    const theme = themeMeta(this.data.theme).label;
    const duration = durationMeta(this.data.duration).label;
    const lines = this.data.planDays
      .map((day) => `${day.title}：${day.stops.map((stop) => `${stop.timeLabel}-${stop.name}`).join('，')}`)
      .join('\n');
    const question = `请帮我优化这条武汉${duration}${theme}行程，补充顺路交通、用餐建议和避坑提醒：\n${lines}`;
    wx.setStorageSync(AI_PENDING_QUESTION_KEY, question);
    wx.switchTab({ url: '/pages/ai-chat/ai-chat' });
  },
});
