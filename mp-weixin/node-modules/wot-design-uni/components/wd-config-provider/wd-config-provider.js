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
  name: "wd-config-provider",
  options: {
    virtualHost: true,
    addGlobalClass: true,
    styleIsolation: "shared"
  }
};
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent(__spreadProps(__spreadValues({}, __default__), {
  props: common_vendor.configProviderProps,
  setup(__props) {
    const None = Symbol("None");
    const hooksProvider = common_vendor.inject(common_vendor.USE_CONFIG_PROVIDER_KEY, None);
    const props = __props;
    const { linkChildren } = common_vendor.useChildren(common_vendor.CONFIG_PROVIDER_KEY);
    const themeClass = common_vendor.computed(() => {
      return `wot-theme-${props.theme} ${props.customClass}`;
    });
    const themeStyle = common_vendor.computed(() => {
      if (hooksProvider !== None) {
        return hooksProvider.themeStyle.value;
      }
      const styleObj = common_vendor.mapThemeVarsToCSSVars(props.themeVars);
      return styleObj ? `${common_vendor.objToStyle(styleObj)}` : "";
    });
    const rootStyle = common_vendor.computed(() => {
      const style = `${themeStyle.value}${props.customStyle}`;
      return style;
    });
    linkChildren({
      themeStyle
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.n(themeClass.value),
        b: common_vendor.s(rootStyle.value),
        c: common_vendor.gei(_ctx, "")
      };
    };
  }
}));
wx.createComponent(_sfc_main);
