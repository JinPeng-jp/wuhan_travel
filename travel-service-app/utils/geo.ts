/**
 * GCJ-02 近似球面距离（米），适用于同城列表/地图展示。
 * 非大地测量级精度，与微信 map 组件坐标系一致。
 */
const EARTH_R_M = 6378137;

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const r1 = (lat1 * Math.PI) / 180;
  const r2 = (lat2 * Math.PI) / 180;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(r1) * Math.cos(r2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_R_M * c;
}

/** 列表卡片展示：不足 1km 用米，否则公里一位小数 */
export function formatDistanceText(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters < 1000) {
    return `${Math.max(1, Math.round(meters))}m`;
  }
  const km = meters / 1000;
  return `${km.toFixed(1)}km`;
}

export function distanceTextForPoi(
  userLat: number,
  userLng: number,
  poiLat: unknown,
  poiLng: unknown
): string {
  const la = Number(poiLat);
  const ln = Number(poiLng);
  if (!Number.isFinite(userLat) || !Number.isFinite(userLng)) return '';
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return '';
  const m = haversineMeters(userLat, userLng, la, ln);
  return formatDistanceText(m);
}
