"use strict";
const TABBAR_STRATEGY_MAP = {
  NATIVE_TABBAR: 1,
  CUSTOM_TABBAR: 2
};
const selectedTabbarStrategy = TABBAR_STRATEGY_MAP.CUSTOM_TABBAR;
const nativeTabbarList = [
  {
    iconPath: "static/tabbar/home.png",
    selectedIconPath: "static/tabbar/homeHL.png",
    pagePath: "pages/index/index",
    text: "首页"
  },
  {
    iconPath: "static/tabbar/personal.png",
    selectedIconPath: "static/tabbar/personalHL.png",
    pagePath: "pages/me/me",
    text: "个人"
  }
];
const customTabbarList = [
  {
    text: "首页",
    pagePath: "pages/index/index",
    // 注意 unocss 图标需要如下处理：（二选一）
    // 1）在fg-tabbar.vue页面上引入一下并注释掉（见tabbar/index.vue代码第2行）
    // 2）配置到 unocss.config.ts 的 safelist 中
    iconType: "unocss",
    icon: "i-carbon-home"
    // badge: 'dot',
  },
  {
    text: "地图",
    pagePath: "pages/map/index",
    // 注意 unocss 图标需要如下处理：（二选一）
    // 1）在fg-tabbar.vue页面上引入一下并注释掉（见tabbar/index.vue代码第2行）
    // 2）配置到 unocss.config.ts 的 safelist 中
    iconType: "unocss",
    icon: "i-carbon-location"
    // badge: 'dot',
  },
  // 鼓包配置示例（2025-12-31）
  // 中间鼓包tabbarItem配置：通常是扫描按钮、发布按钮、更多按钮等，点击触发业务逻辑
  // {
  //   pagePath: 'pages/me/me',
  //   text: '我的',
  //   // 1）在fg-tabbar.vue页面上引入一下并注释掉（见tabbar/index.vue代码第2行）
  //   // 2）配置到 unocss.config.ts 的 safelist 中
  //   iconType: 'image',
  //   icon: '/static/tabbar/scan.png',
  //   isBulge: true,
  // },
  {
    pagePath: "pages/about/about",
    text: "关于",
    // 1）在fg-tabbar.vue页面上引入一下并注释掉（见tabbar/index.vue代码第2行）
    // 2）配置到 unocss.config.ts 的 safelist 中
    iconType: "unocss",
    icon: "i-carbon-menu",
    // badge: 10,
    roles: ["admin"]
  },
  {
    pagePath: "pages/me/me",
    text: "我的",
    // 1）在fg-tabbar.vue页面上引入一下并注释掉（见tabbar/index.vue代码第2行）
    // 2）配置到 unocss.config.ts 的 safelist 中
    iconType: "unocss",
    icon: "i-carbon-user"
    // badge: 10,
  }
  // 其他类型演示
  // 1、uiLib
  // {
  //   pagePath: 'pages/index/index',
  //   text: '首页',
  //   iconType: 'uiLib',
  //   icon: 'home',
  // },
  // 2、iconfont
  // {
  //   pagePath: 'pages/index/index',
  //   text: '首页',
  //   // 注意 iconfont 图标需要额外加上 'iconfont'，如下
  //   iconType: 'iconfont',
  //   icon: 'iconfont icon-my',
  // },
  // 3、image
  // {
  //   pagePath: 'pages/index/index',
  //   text: '首页',
  //   // 使用 ‘image’时，需要配置 icon + iconActive 2张图片
  //   iconType: 'image',
  //   icon: '/static/tabbar/home.png',
  //   iconActive: '/static/tabbar/homeHL.png',
  // },
];
const tabbarCacheEnable = [TABBAR_STRATEGY_MAP.NATIVE_TABBAR, TABBAR_STRATEGY_MAP.CUSTOM_TABBAR].includes(selectedTabbarStrategy);
const customTabbarEnable = [TABBAR_STRATEGY_MAP.CUSTOM_TABBAR].includes(selectedTabbarStrategy);
customTabbarEnable ? customTabbarList.map((item) => ({ text: item.text, pagePath: item.pagePath })) : nativeTabbarList;
const tabbarList = customTabbarEnable ? customTabbarList : nativeTabbarList;
exports.customTabbarEnable = customTabbarEnable;
exports.tabbarCacheEnable = tabbarCacheEnable;
exports.tabbarList = tabbarList;
