"use strict";
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_wd_swiper2 = common_vendor.resolveComponent("wd-swiper");
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_easycom_wd_swiper2 + _component_layout_default_uni + _component_global_ku_root)();
}
const _easycom_wd_swiper = () => "../../node-modules/wot-design-uni/components/wd-swiper/wd-swiper.js";
if (!Math) {
  _easycom_wd_swiper();
}
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent(__spreadProps(__spreadValues({}, {
  name: "Home"
}), {
  __name: "index",
  setup(__props) {
    const swiperList = common_vendor.ref([
      { value: "https://picsum.photos/750/400?random=1", text: "武汉经开区欢迎你" },
      { value: "https://picsum.photos/750/400?random=2", text: "探索经开之美" },
      { value: "https://picsum.photos/750/400?random=3", text: "文旅融合新体验" }
    ]);
    const current = common_vendor.ref(0);
    const categories = common_vendor.ref([
      { icon: "i-solar-map-point-bold", text: "特色景点", id: 1, color: "#10b981" },
      { icon: "i-solar-buildings-bold", text: "酒店民宿", id: 2, color: "#6366f1" },
      { icon: "i-solar-book-bold", text: "城市书房", id: 3, color: "#f59e0b" },
      { icon: "i-solar-cup-hot-bold", text: "特色美食", id: 4, color: "#ef4444" },
      { icon: "i-solar-bag-bold", text: "购物休闲", id: 5, color: "#ec4899" },
      { icon: "i-solar-telescope-bold", text: "文博场馆", id: 6, color: "#8b5cf6" },
      { icon: "i-solar-leaf-bold", text: "公园绿地", id: 7, color: "#22c55e" },
      { icon: "i-solar-music-note-bold", text: "文艺演出", id: 8, color: "#06b6d4" }
    ]);
    const activities = common_vendor.ref([
      {
        id: 1,
        title: "经开区春季赏花节",
        date: "2026-04-15",
        location: "设法山公园",
        image: "https://picsum.photos/200/150?random=10",
        tag: "热门"
      },
      {
        id: 2,
        title: "非遗文化展览",
        date: "2026-04-20",
        location: "经开区文化馆",
        image: "https://picsum.photos/200/150?random=11",
        tag: "文化"
      },
      {
        id: 3,
        title: "亲子研学活动",
        date: "2026-04-25",
        location: "龙灵山生态公园",
        image: "https://picsum.photos/200/150?random=12",
        tag: "亲子"
      }
    ]);
    const hotSpots = common_vendor.ref([
      {
        id: 1,
        name: "设法山三国历史文化公园",
        rating: 4.8,
        distance: "3.2km",
        image: "https://picsum.photos/300/200?random=20",
        tag: "必游"
      },
      {
        id: 2,
        name: "武汉万达乐园",
        rating: 4.6,
        distance: "5.1km",
        image: "https://picsum.photos/300/200?random=21",
        tag: "娱乐"
      },
      {
        id: 3,
        name: "汤湖图书馆",
        rating: 4.9,
        distance: "2.8km",
        image: "https://picsum.photos/300/200?random=22",
        tag: "文艺"
      }
    ]);
    const strategies = common_vendor.ref([
      {
        id: 1,
        title: "经开区一日游最佳路线推荐",
        author: "旅行达人小王",
        likes: 328,
        image: "https://picsum.photos/350/450?random=30",
        tag: "经典必玩"
      },
      {
        id: 2,
        title: "藏在经开区的宝藏书店",
        author: "文艺青年",
        likes: 256,
        image: "https://picsum.photos/350/280?random=31",
        tag: "文艺打卡"
      },
      {
        id: 3,
        title: "周末遛娃好去处合集",
        author: "宝妈日记",
        likes: 512,
        image: "https://picsum.photos/350/380?random=32",
        tag: "亲子游"
      },
      {
        id: 4,
        title: "经开区美食地图来袭",
        author: "吃货小分队",
        likes: 876,
        image: "https://picsum.photos/350/320?random=33",
        tag: "美食攻略"
      },
      {
        id: 5,
        title: "拍照打卡地推荐",
        author: "摄影爱好者",
        likes: 445,
        image: "https://picsum.photos/350/400?random=34",
        tag: "拍照指南"
      },
      {
        id: 6,
        title: "夜游经开新体验",
        author: "夜猫子",
        likes: 298,
        image: "https://picsum.photos/350/350?random=35",
        tag: "夜生活"
      }
    ]);
    function onSwiperClick(e) {
      common_vendor.index.showToast({
        title: `查看第 ${e.index + 1} 张图片`,
        icon: "none"
      });
    }
    function onCategoryClick(item) {
      common_vendor.index.navigateTo({
        url: `/pages/category/detail?id=${item.id}`
      });
    }
    function onActivityClick(item) {
      common_vendor.index.navigateTo({
        url: "/pages/calendar/index"
      });
    }
    function onHotSpotClick(item) {
      common_vendor.index.showToast({
        title: `查看详情：${item.name}`,
        icon: "none"
      });
    }
    function onStrategyClick(item) {
      common_vendor.index.navigateTo({
        url: "/pages/strategy/detail"
      });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(onSwiperClick),
        b: common_vendor.o(($event) => common_vendor.isRef(current) ? current.value = $event : null),
        c: common_vendor.p({
          list: common_vendor.unref(swiperList),
          autoplay: true,
          interval: 4e3,
          ["indicator-position"]: "bottom",
          ["image-mode"]: "aspectFill",
          height: "380rpx",
          ["custom-indicator-class"]: "custom-indicator",
          current: common_vendor.unref(current)
        }),
        d: common_vendor.f(common_vendor.unref(categories), (item, index, i0) => {
          return {
            a: common_vendor.n(item.icon),
            b: item.color,
            c: `linear-gradient(135deg, ${item.color}15 0%, ${item.color}25 100%)`,
            d: `${item.color}30`,
            e: common_vendor.t(item.text),
            f: item.id,
            g: `${index * 50}ms`,
            h: common_vendor.o(($event) => onCategoryClick(item), item.id)
          };
        }),
        e: common_vendor.f(common_vendor.unref(activities).slice(0, 3), (item, index, i0) => {
          return {
            a: common_vendor.t(item.date.split("-")[2]),
            b: common_vendor.t(item.date.split("-")[1]),
            c: common_vendor.t(item.title),
            d: common_vendor.t(item.location),
            e: item.id,
            f: `${index * 80}ms`,
            g: common_vendor.o(($event) => onActivityClick(), item.id)
          };
        }),
        f: common_vendor.f(common_vendor.unref(hotSpots), (item, index, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.tag),
            c: common_vendor.t(item.rating),
            d: common_vendor.t(item.name),
            e: common_vendor.t(item.distance),
            f: item.id,
            g: `${index * 80}ms`,
            h: common_vendor.o(($event) => onHotSpotClick(item), item.id)
          };
        }),
        g: common_vendor.f(common_vendor.unref(strategies).filter((_, i) => i % 2 === 0), (item, k0, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.tag),
            c: common_vendor.t(item.title),
            d: common_vendor.t(item.author),
            e: common_vendor.t(item.likes),
            f: item.id,
            g: common_vendor.o(($event) => onStrategyClick(), item.id)
          };
        }),
        h: common_vendor.f(common_vendor.unref(strategies).filter((_, i) => i % 2 === 1), (item, k0, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.tag),
            c: common_vendor.t(item.title),
            d: common_vendor.t(item.author),
            e: common_vendor.t(item.likes),
            f: item.id,
            g: common_vendor.o(($event) => onStrategyClick(), item.id)
          };
        }),
        i: common_vendor.gei(_ctx, "")
      };
    };
  }
}));
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-83a5a03c"]]);
wx.createPage(MiniProgramPage);
