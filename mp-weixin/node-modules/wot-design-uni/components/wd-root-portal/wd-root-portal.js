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
const common_vendor = require("../../../../common/vendor.js");
const __default__ = {
  name: "wd-root-portal",
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: "shared"
  }
};
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent(__spreadProps(__spreadValues({}, __default__), {
  setup(__props) {
    const None = Symbol("None");
    const hooksProvider = common_vendor.inject(common_vendor.USE_CONFIG_PROVIDER_KEY, None);
    const { parent: configProvider } = common_vendor.useParent(common_vendor.CONFIG_PROVIDER_KEY);
    const configProviderStyle = common_vendor.computed(() => {
      return hooksProvider !== None ? hooksProvider.themeStyle.value || "" : (configProvider == null ? void 0 : configProvider.themeStyle.value) || "";
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.s(configProviderStyle.value),
        b: common_vendor.gei(_ctx, "")
      };
    };
  }
}));
wx.createComponent(_sfc_main);
