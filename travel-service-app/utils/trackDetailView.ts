import api from '../services/api';

export type DetailTargetType = 'SCENIC' | 'POI' | 'ACTIVITY' | 'STRATEGY' | 'FEEDBACK';

/** 详情页曝光上报（需已静默登录有 userId）；每次进入记一条，同一用户多次进入累计多次 */
export function trackDetailPageView(targetType: DetailTargetType, targetId: number) {
  const id = Number(targetId);
  if (!Number.isFinite(id) || id <= 0) return;
  const uid = wx.getStorageSync('userId');
  if (!uid) return;
  api.postPageView({ targetType, targetId: id, clientTs: Date.now() }).catch(() => {});
}
