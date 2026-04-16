"use strict";
const pages = [
  {
    path: "pages/index/index",
    type: "home",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "武汉经开区文旅"
    }
  },
  {
    path: "pages/about/about",
    type: "page",
    style: {
      navigationBarTitleText: "关于"
    }
  },
  {
    path: "pages/auth/login",
    type: "page",
    style: {
      navigationBarTitleText: "登录"
    }
  },
  {
    path: "pages/auth/register",
    type: "page",
    style: {
      navigationBarTitleText: "注册"
    }
  },
  {
    path: "pages/calendar/index",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "活动日历"
    }
  },
  {
    path: "pages/category/detail",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "分类详情"
    }
  },
  {
    path: "pages/map/index",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "地图导览"
    }
  },
  {
    path: "pages/me/me",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "我的"
    }
  },
  {
    path: "pages/spot/detail",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "景点详情"
    }
  },
  {
    path: "pages/strategy/detail",
    type: "page",
    style: {
      navigationStyle: "custom",
      navigationBarTitleText: "攻略详情"
    }
  }
];
const subPackages = [];
exports.pages = pages;
exports.subPackages = subPackages;
