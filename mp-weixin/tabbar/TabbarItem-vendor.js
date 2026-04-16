"use strict";
const common_vendor = require("../common/vendor.js");
const tabbar_store = require("./store.js");
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "TabbarItem",
  props: {
    item: {},
    index: {},
    isBulge: { type: Boolean }
  },
  setup(__props) {
    function getImageByIndex(index, item) {
      if (!item.iconActive) {
        console.warn("image 模式下，需要配置 iconActive (高亮时的图片），否则无法切换高亮图片");
        return item.icon;
      }
      return tabbar_store.tabbarStore.curIdx === index ? item.iconActive : item.icon;
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: _ctx.item.iconType === "uiLib"
      }, _ctx.item.iconType === "uiLib" ? {} : {}, {
        b: _ctx.item.iconType === "unocss" || _ctx.item.iconType === "iconfont"
      }, _ctx.item.iconType === "unocss" || _ctx.item.iconType === "iconfont" ? {
        c: common_vendor.n(_ctx.item.icon),
        d: common_vendor.n(_ctx.isBulge ? "text-80px" : "text-20px")
      } : {}, {
        e: _ctx.item.iconType === "image"
      }, _ctx.item.iconType === "image" ? {
        f: getImageByIndex(_ctx.index, _ctx.item),
        g: common_vendor.n(_ctx.isBulge ? "h-80px w-80px" : "h-24px w-24px")
      } : {}, {
        h: !_ctx.isBulge
      }, !_ctx.isBulge ? {
        i: common_vendor.t(_ctx.item.text)
      } : {}, {
        j: _ctx.item.badge
      }, _ctx.item.badge ? common_vendor.e({
        k: _ctx.item.badge === "dot"
      }, _ctx.item.badge === "dot" ? {} : {
        l: common_vendor.t(_ctx.item.badge > 99 ? "99+" : _ctx.item.badge)
      }) : {}, {
        m: common_vendor.gei(_ctx, "")
      });
    };
  }
});
exports._sfc_main = _sfc_main;
