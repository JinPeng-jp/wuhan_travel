/**
 * 与小程序「玩转武汉」品类文案一致
 * 来源：travel-service-app/pages/index/index.ts categories、pages/category-poi/category-poi.ts TITLE_MAP
 */
export const WUHAN_SCENIC_TITLE = '特色景点'

/** 与 poi_category.code 一致；SCENIC 与酒店美食等同级，均为地点标签 */
export const WUHAN_POI_CATEGORY_LABELS: Record<string, string> = {
  SCENIC: '特色景点',
  HOTEL: '酒店民宿',
  LIBRARY: '城市书房',
  FOOD: '特色美食',
  SHOP: '购物休闲',
  MUSEUM: '文博场馆',
  PARK: '公园绿地',
  SHOW: '文艺演出',
}

/** 管理端快速筛选顺序；小程序首页「特色景点」仍走景点列表时，后台可用 SCENIC 标签维护 POI */
export const WUHAN_POI_CATEGORY_ORDER = ['SCENIC', 'HOTEL', 'LIBRARY', 'FOOD', 'SHOP', 'MUSEUM', 'PARK', 'SHOW'] as const
