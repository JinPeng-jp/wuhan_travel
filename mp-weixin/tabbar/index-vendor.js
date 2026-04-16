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
const common_vendor = require("../common/vendor.js");
const tabbar_config = require("./config.js");
const tabbar_store = require("./store.js");
if (!Math) {
  TabbarItem();
}
const TabbarItem = () => "./TabbarItem.js";
const activeColor = "var(--jk-primary, #07c160)";
const inactiveColor = "#999999";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent(__spreadProps(__spreadValues({}, {
  virtualHost: true
}), {
  __name: "index",
  setup(__props) {
    function handleClickBulge() {
      common_vendor.index.showToast({
        title: "点击了中间的鼓包tabbarItem",
        icon: "none"
      });
    }
    function handleClick(index) {
      if (index === tabbar_store.tabbarStore.curIdx) {
        return;
      }
      const list = tabbar_store.tabbarList.value;
      if (!list[index]) {
        return;
      }
      if (list[index].isBulge) {
        handleClickBulge();
        return;
      }
      const url = list[index].pagePath;
      tabbar_store.tabbarStore.setCurIdx(index);
      if (tabbar_config.tabbarCacheEnable) {
        common_vendor.index.switchTab({ url });
      } else {
        common_vendor.index.navigateTo({ url });
      }
    }
    function getColorByIndex(index) {
      return tabbar_store.tabbarStore.curIdx === index ? activeColor : inactiveColor;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.unref(tabbar_config.customTabbarEnable)
      }, common_vendor.unref(tabbar_config.customTabbarEnable) ? {
        b: common_vendor.f(common_vendor.unref(tabbar_store.tabbarList), (item, index, i0) => {
          return common_vendor.e({
            a: item.isBulge
          }, item.isBulge ? {
            b: "f0a0c94b-0-" + i0,
            c: common_vendor.p({
              item,
              index,
              ["is-bulge"]: true
            })
          } : {
            d: "f0a0c94b-1-" + i0,
            e: common_vendor.p({
              item,
              index
            })
          }, {
            f: index,
            g: getColorByIndex(index),
            h: common_vendor.o(($event) => handleClick(index), index)
          });
        }),
        c: common_vendor.o(() => {
        }),
        d: common_vendor.gei(_ctx, "")
      } : {});
    };
  }
}));
exports._sfc_main = _sfc_main;
