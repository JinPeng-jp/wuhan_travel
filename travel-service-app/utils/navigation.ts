export type NavigationTarget = {
  latitude: number;
  longitude: number;
  name: string;
  address?: string;
  scale?: number;
};

export function isValidNavigationTarget(target: NavigationTarget): boolean {
  const lat = Number(target.latitude);
  const lng = Number(target.longitude);
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    (Math.abs(lat) > 1e-6 || Math.abs(lng) > 1e-6)
  );
}

export function isWechatDevtools(): boolean {
  try {
    return wx.getSystemInfoSync().platform === 'devtools';
  } catch {
    return false;
  }
}

function previewUrl(target: NavigationTarget): string {
  const q = [
    `latitude=${encodeURIComponent(String(target.latitude))}`,
    `longitude=${encodeURIComponent(String(target.longitude))}`,
    `name=${encodeURIComponent(target.name || '目的地')}`,
    `address=${encodeURIComponent(target.address || '')}`,
    `scale=${encodeURIComponent(String(target.scale || 16))}`,
  ].join('&');
  return `/pages/navigation/navigation?${q}`;
}

export function copyNavigationTarget(target: NavigationTarget) {
  const address = target.address ? `\n地址：${target.address}` : '';
  wx.setClipboardData({
    data: `${target.name}${address}\n坐标：${target.latitude},${target.longitude}`,
    success: () => {
      wx.showToast({ title: '地点信息已复制', icon: 'success' });
    },
  });
}

export function openNavigation(target: NavigationTarget) {
  if (!isValidNavigationTarget(target)) {
    wx.showToast({ title: '暂无精确坐标', icon: 'none' });
    return;
  }

  if (isWechatDevtools()) {
    wx.navigateTo({ url: previewUrl(target) });
    return;
  }

  wx.openLocation({
    latitude: target.latitude,
    longitude: target.longitude,
    name: target.name || '目的地',
    address: target.address || '',
    scale: target.scale || 16,
    fail: () => {
      wx.navigateTo({ url: previewUrl(target) });
    },
  });
}
