import { resolveMediaUrl } from './media';

/**
 * 景点图由后端在库中存完整 OSS HTTPS（如 figure/scenic_{景点id}_1.* 与 _2.*），
 * 小程序不写死路径，只消费接口字段。
 */

/** 详情页轮播：优先 images，否则解析 cover_images / coverImages 逗号分隔 */
export function buildScenicDetailImageUrls(scenic: Record<string, any> | null | undefined): string[] {
  if (!scenic) return [];
  const arr = scenic.images;
  if (Array.isArray(arr) && arr.length > 0) {
    return arr.map((u: string) => resolveMediaUrl(u)).filter(Boolean);
  }
  const raw = scenic.coverImages ?? scenic.cover_images;
  if (typeof raw === 'string' && raw.trim()) {
    return raw.split(',').map((s: string) => resolveMediaUrl(s.trim())).filter(Boolean);
  }
  const one = scenic.coverImage ?? scenic.cover_image;
  if (typeof one === 'string' && one.trim()) {
    return [resolveMediaUrl(one.trim())];
  }
  return [];
}

/** 首页热门列表缩略图：后端 coverImage 已为第一张完整 URL */
export function normalizeHotScenicCover(s: Record<string, any>): string {
  const u = s.coverImage ?? s.cover_image ?? '';
  return resolveMediaUrl(typeof u === 'string' ? u : '');
}
