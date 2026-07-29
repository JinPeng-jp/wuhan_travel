export const STORAGE_WX_LOGIN = 'wxProfileLogin';

export function hasProfileLogin(): boolean {
  return wx.getStorageSync(STORAGE_WX_LOGIN) === true;
}

export function requireProfileLogin(actionText = '继续操作'): boolean {
  if (hasProfileLogin()) return true;

  wx.showModal({
    title: '请先登录',
    content: `登录后即可${actionText}。`,
    confirmText: '去登录',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        wx.switchTab({ url: '/pages/user/user' });
      }
    },
  });

  return false;
}
