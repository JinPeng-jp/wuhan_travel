/** 首页 / 列表双列瀑布流：按估算高度把卡片均衡分到左右列 */

export function estimateCardHeight(item: { title?: string; coverTall?: boolean }): number {
  const title = item.title || '';
  const titleLines = title.length > 22 ? 2 : 1;
  const img = item.coverTall ? 400 : 300;
  const meta = 96;
  return img + titleLines * 56 + meta;
}

export function splitStrategyMasonry<T extends Record<string, unknown>>(items: T[]): {
  left: Array<T & { coverTall: boolean }>;
  right: Array<T & { coverTall: boolean }>;
} {
  const left: Array<T & { coverTall: boolean }> = [];
  const right: Array<T & { coverTall: boolean }> = [];
  let hL = 0;
  let hR = 0;
  (items || []).forEach((raw, i) => {
    const it = { ...raw, coverTall: i % 3 !== 1 } as T & { coverTall: boolean };
    const h = estimateCardHeight(it);
    if (hL <= hR) {
      left.push(it);
      hL += h;
    } else {
      right.push(it);
      hR += h;
    }
  });
  return { left, right };
}
