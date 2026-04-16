"use strict";
const common_vendor = require("./common/vendor.js");
const composables_useTheme = require("./composables/useTheme.js");
const tabbar_store = require("./tabbar/store.js");
const utils_index = require("./utils/index.js");
if (!Array) {
  const _easycom_wd_config_provider2 = common_vendor.resolveComponent("wd-config-provider");
  _easycom_wd_config_provider2();
}
const _easycom_wd_config_provider = () => "./node-modules/wot-design-uni/components/wd-config-provider/wd-config-provider.js";
if (!Math) {
  (_easycom_wd_config_provider + FgTabbar)();
}
const FgTabbar = () => "./tabbar/index.js";
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "App.ku",
  setup(__props, { expose: __expose }) {
    const isCurrentPageTabbar = common_vendor.ref(true);
    common_vendor.onShow(() => {
      console.log("App.ku.vue onShow", utils_index.currRoute());
      const { path } = utils_index.currRoute();
      if (path === "/") {
        isCurrentPageTabbar.value = true;
      } else {
        isCurrentPageTabbar.value = tabbar_store.isPageTabbar(path);
      }
    });
    common_vendor.ref("Hello AppKuVue");
    const exposeRef = common_vendor.ref("this is form app.Ku.vue");
    __expose({
      exposeRef
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.s(common_vendor.unref(composables_useTheme.wenlvCSSVars)),
        b: common_vendor.p({
          ["theme-vars"]: common_vendor.unref(composables_useTheme.wenlvThemeVars)
        }),
        c: isCurrentPageTabbar.value
      }, isCurrentPageTabbar.value ? {} : {}, {
        d: common_vendor.gei(_ctx, "")
      });
    };
  }
});
exports._sfc_main = _sfc_main;
