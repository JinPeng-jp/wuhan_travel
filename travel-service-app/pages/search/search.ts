import api from '../../services/api';
import { resolveMediaUrl } from '../../utils/media';
import { buildPoiImageUrls } from '../../utils/poiMedia';
import { buildScenicDetailImageUrls, normalizeHotScenicCover } from '../../utils/scenicMedia';

type SearchType = 'ALL' | 'SCENIC' | 'POI' | 'ACTIVITY' | 'STRATEGY';

type SearchItem = {
  key: string;
  id: number;
  type: Exclude<SearchType, 'ALL'>;
  typeLabel: string;
  title: string;
  subtitle: string;
  meta: string;
  cover: string;
  url: string;
  haystack: string;
};

type SearchTab = {
  key: SearchType;
  label: string;
  count: number;
};

const SEARCH_HISTORY_KEY = 'globalSearchHistory';

const FALLBACK_POI_CODES = ['HOTEL', 'LIBRARY', 'FOOD', 'SHOP', 'MUSEUM', 'PARK', 'SHOW'];

const TYPE_LABEL: Record<Exclude<SearchType, 'ALL'>, string> = {
  SCENIC: '景区',
  POI: '玩乐',
  ACTIVITY: '活动',
  STRATEGY: '攻略',
};

function safeText(v: unknown): string {
  return String(v ?? '').trim();
}

function shorten(v: unknown, max = 72): string {
  const text = safeText(v).replace(/\s+/g, ' ');
  return text.length > max ? text.slice(0, max) + '...' : text;
}

function numberId(v: unknown): number {
  const id = Number(v);
  return Number.isFinite(id) ? id : 0;
}

function joinMeta(parts: unknown[]): string {
  return parts.map((p) => safeText(p)).filter(Boolean).slice(0, 3).join(' · ');
}

function buildHaystack(item: Omit<SearchItem, 'haystack'>): string {
  return [item.typeLabel, item.title, item.subtitle, item.meta].join(' ').toLowerCase();
}

function scoreItem(item: SearchItem, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  if (!item.haystack.includes(q)) return 0;

  let score = 1;
  if (item.title.toLowerCase().includes(q)) score += 8;
  if (item.meta.toLowerCase().includes(q)) score += 3;
  if (item.subtitle.toLowerCase().includes(q)) score += 2;
  return score;
}

function uniqueItems(items: SearchItem[]): SearchItem[] {
  const seen = new Set<string>();
  const out: SearchItem[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.key)) continue;
    seen.add(item.key);
    out.push(item);
  }
  return out;
}

function makeItem(input: Omit<SearchItem, 'haystack'>): SearchItem {
  return {
    ...input,
    haystack: buildHaystack(input),
  };
}

function mapPoi(raw: any): SearchItem | null {
  const id = numberId(raw.poiId ?? raw.poi_id ?? raw.id);
  const title = safeText(raw.name);
  if (!id || !title) return null;
  const images = buildPoiImageUrls(raw);
  const cover = images[0] || resolveMediaUrl(raw.coverImage || raw.cover_image);
  const subtitle = shorten(raw.shortIntro || raw.short_intro || raw.description || raw.location || raw.shortAddress);
  const meta = joinMeta([
    raw.categoryName || raw.category_name || raw.slotTag || raw.slot_tag,
    raw.priceLabel || raw.price_label,
    raw.location || raw.shortAddress || raw.short_address,
  ]);
  return makeItem({
    key: `POI:${id}`,
    id,
    type: 'POI',
    typeLabel: TYPE_LABEL.POI,
    title,
    subtitle,
    meta,
    cover,
    url: `/pages/poi-detail/poi-detail?id=${id}`,
  });
}

function mapScenic(raw: any): SearchItem | null {
  const id = numberId(raw.id);
  const title = safeText(raw.name);
  if (!id || !title) return null;
  const images = buildScenicDetailImageUrls(raw);
  const cover = images[0] || normalizeHotScenicCover(raw);
  const subtitle = shorten(raw.shortIntro || raw.short_intro || raw.description || raw.location);
  const meta = joinMeta([raw.level || raw.levelLabel, raw.priceLabel || raw.price_label, raw.location]);
  return makeItem({
    key: `SCENIC:${id}`,
    id,
    type: 'SCENIC',
    typeLabel: TYPE_LABEL.SCENIC,
    title,
    subtitle,
    meta,
    cover,
    url: `/pages/scenic-detail/scenic-detail?id=${id}`,
  });
}

function mapStrategy(raw: any): SearchItem | null {
  const id = numberId(raw.id);
  const title = safeText(raw.title);
  if (!id || !title) return null;
  const cover = resolveMediaUrl(raw.coverImage || raw.cover_image);
  const subtitle = shorten(raw.summary || raw.content || raw.description || raw.authorName || raw.author_name);
  const meta = joinMeta([raw.tag, raw.authorName || raw.author_name, raw.likeCount != null ? `${raw.likeCount}赞` : '']);
  return makeItem({
    key: `STRATEGY:${id}`,
    id,
    type: 'STRATEGY',
    typeLabel: TYPE_LABEL.STRATEGY,
    title,
    subtitle,
    meta,
    cover,
    url: `/pages/strategy-detail/strategy-detail?id=${id}`,
  });
}

function mapActivity(raw: any): SearchItem | null {
  const id = numberId(raw.id);
  const title = safeText(raw.title || raw.name);
  if (!id || !title) return null;
  const cover = resolveMediaUrl(raw.coverImage || raw.cover_image);
  const eventDate = safeText(raw.eventDate || raw.event_date);
  const venue = safeText(raw.venueName || raw.venue_name || raw.location);
  const subtitle = shorten(raw.summary || raw.description || venue || eventDate);
  const meta = joinMeta([eventDate, raw.timeRangeLabel || raw.time_range_label, venue]);
  return makeItem({
    key: `ACTIVITY:${id}`,
    id,
    type: 'ACTIVITY',
    typeLabel: TYPE_LABEL.ACTIVITY,
    title,
    subtitle,
    meta,
    cover,
    url: `/pages/activity-detail/activity-detail?id=${id}`,
  });
}

function buildTabs(items: SearchItem[]): SearchTab[] {
  const count = (type: SearchType) => (type === 'ALL' ? items.length : items.filter((x) => x.type === type).length);
  return [
    { key: 'ALL', label: '全部', count: count('ALL') },
    { key: 'SCENIC', label: '景区', count: count('SCENIC') },
    { key: 'POI', label: '玩乐', count: count('POI') },
    { key: 'ACTIVITY', label: '活动', count: count('ACTIVITY') },
    { key: 'STRATEGY', label: '攻略', count: count('STRATEGY') },
  ];
}

Page({
  _sourceItems: [] as SearchItem[],
  _sourceReady: false,
  _loadingSourceTask: null as Promise<void> | null,

  data: {
    query: '',
    activeType: 'ALL' as SearchType,
    tabs: buildTabs([]) as SearchTab[],
    displayItems: [] as SearchItem[],
    history: [] as string[],
    loading: false,
    sourceReady: false,
    searched: false,
  },

  onLoad(query: Record<string, string | undefined>) {
    const keyword = safeText(query.keyword ? decodeURIComponent(query.keyword) : '');
    this.setData({
      query: keyword,
      history: this.readHistory(),
    });
    this.ensureSources().then(() => {
      this.applyResults();
      if (keyword) this.rememberQuery(keyword);
    });
  },

  readHistory(): string[] {
    const raw = wx.getStorageSync(SEARCH_HISTORY_KEY);
    return Array.isArray(raw) ? raw.filter((x) => typeof x === 'string' && x.trim()).slice(0, 8) : [];
  },

  rememberQuery(query: string) {
    const text = query.trim();
    if (!text) return;
    const next = [text, ...this.data.history.filter((x) => x !== text)].slice(0, 8);
    wx.setStorageSync(SEARCH_HISTORY_KEY, next);
    this.setData({ history: next });
  },

  ensureSources(): Promise<void> {
    if (this._sourceReady) return Promise.resolve();
    if (this._loadingSourceTask) return this._loadingSourceTask;

    this.setData({ loading: true });
    this._loadingSourceTask = this.fetchSources()
      .then((items) => {
        this._sourceItems = uniqueItems(items);
        this._sourceReady = true;
        this.setData({ sourceReady: true });
      })
      .catch((e) => {
        console.error('load search sources', e);
        wx.showToast({ title: '搜索数据加载失败', icon: 'none' });
      })
      .finally(() => {
        this._loadingSourceTask = null;
        this.setData({ loading: false });
      });
    return this._loadingSourceTask;
  },

  async fetchSources(): Promise<SearchItem[]> {
    const cats = await api.getPoiCategories().catch(() => []);
    const categoryCodes = Array.isArray(cats)
      ? cats
          .map((c: any) => safeText(c.code).toUpperCase())
          .filter((code: string) => code && code !== 'SCENIC')
      : [];
    const poiCodes = categoryCodes.length ? categoryCodes : FALLBACK_POI_CODES;

    const poiGroupTasks = poiCodes.map((code) =>
      api.getPoiList(code)
        .then((rows) => (Array.isArray(rows) ? rows : []))
        .catch(() => []),
    );

    const [homeHotPoi, scenicRows, strategyPage, activityRows, poiGroups] = await Promise.all([
      api.getHomeHotRecommend().catch(() => []),
      api.getHotScenics().catch(() => []),
      api.getStrategyList(1, 50).catch(() => ({ list: [] })),
      api.getActivityUpcoming(30).catch(() => []),
      Promise.all(poiGroupTasks),
    ]);

    const items: SearchItem[] = [];
    for (const row of Array.isArray(homeHotPoi) ? homeHotPoi : []) {
      const item = mapPoi(row);
      if (item) items.push(item);
    }
    for (const rows of poiGroups) {
      for (const row of rows) {
        const item = mapPoi(row);
        if (item) items.push(item);
      }
    }
    for (const row of Array.isArray(scenicRows) ? scenicRows : []) {
      const item = mapScenic(row);
      if (item) items.push(item);
    }
    const strategies = Array.isArray((strategyPage as any)?.list) ? (strategyPage as any).list : [];
    for (const row of strategies) {
      const item = mapStrategy(row);
      if (item) items.push(item);
    }
    for (const row of Array.isArray(activityRows) ? activityRows : []) {
      const item = mapActivity(row);
      if (item) items.push(item);
    }
    return items;
  },

  applyResults() {
    const query = this.data.query.trim();
    const activeType = this.data.activeType;
    const scored = this._sourceItems
      .map((item) => ({ item, score: scoreItem(item, query) }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((row) => row.item);
    const base = activeType === 'ALL' ? scored : scored.filter((item) => item.type === activeType);
    const displayItems = query ? base : base.slice(0, 20);
    this.setData({
      tabs: buildTabs(scored),
      displayItems,
      searched: !!query || activeType !== 'ALL',
    });
  },

  onQueryInput(e: any) {
    const query = safeText(e.detail.value);
    this.setData({ query });
    this.ensureSources().then(() => this.applyResults());
  },

  onSearchConfirm() {
    const query = this.data.query.trim();
    this.ensureSources().then(() => {
      this.applyResults();
      if (query) this.rememberQuery(query);
    });
  },

  onClear() {
    this.setData({ query: '', activeType: 'ALL' });
    this.applyResults();
  },

  onTabTap(e: any) {
    const type = safeText(e.currentTarget.dataset.type) as SearchType;
    if (!type || type === this.data.activeType) return;
    this.setData({ activeType: type });
    this.ensureSources().then(() => this.applyResults());
  },

  onHistoryTap(e: any) {
    const keyword = safeText(e.currentTarget.dataset.keyword);
    if (!keyword) return;
    this.setData({ query: keyword, activeType: 'ALL' });
    this.ensureSources().then(() => {
      this.applyResults();
      this.rememberQuery(keyword);
    });
  },

  onClearHistory() {
    wx.removeStorageSync(SEARCH_HISTORY_KEY);
    this.setData({ history: [] });
  },

  onItemTap(e: any) {
    const url = safeText(e.currentTarget.dataset.url);
    if (!url) return;
    wx.navigateTo({ url });
  },
});
