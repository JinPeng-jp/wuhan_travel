import { API_BASE_URL } from '../services/api';

/**
 * Banner/景点图在库里存完整 OSS https（如 figure/banner_*、figure/scenic_{id}_1|2.*），
 * 小程序不写死 OSS 路径，随接口返回即可。
 * 仅当仍有「相对路径 /uploads/...」且需拼到非 API 域名时填写（头像本地上传仍走 API 域名即可）。
 */
export const MEDIA_BASE_URL = '';

/** 将后端返回的相对路径（如 /uploads/avatars/x.jpg）转为小程序可请求的网络地址 */
export function resolveMediaUrl(path: string | null | undefined): string {
  if (path == null) return '';
  const p = String(path).trim();
  if (!p) return '';
  if (/^https?:\/\//i.test(p) || p.startsWith('wxfile://') || p.startsWith('data:')) {
    return p;
  }
  if (p.startsWith('/')) {
    const base = MEDIA_BASE_URL || API_BASE_URL;
    return base + p;
  }
  return p;
}
