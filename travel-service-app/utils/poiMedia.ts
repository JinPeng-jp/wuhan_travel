import { resolveMediaUrl } from './media';

/** POI 列表/详情轮播：解析 cover_images / coverImages */
export function buildPoiImageUrls(poi: Record<string, any> | null | undefined): string[] {
  if (!poi) return [];
  const raw = poi.coverImages ?? poi.cover_images;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',').map((s: string) => resolveMediaUrl(s.trim())).filter(Boolean);
  }
  const one = poi.coverImage ?? poi.cover_image;
  if (typeof one === 'string' && one.trim()) {
    return [resolveMediaUrl(one.trim())];
  }
  return [];
}
