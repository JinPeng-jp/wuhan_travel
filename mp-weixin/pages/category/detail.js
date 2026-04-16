"use strict";
const common_vendor = require("../../common/vendor.js");
const hooks_useNavbarScroll = require("../../hooks/useNavbarScroll.js");
if (!Array) {
  const _easycom_wd_navbar2 = common_vendor.resolveComponent("wd-navbar");
  const _easycom_z_paging2 = common_vendor.resolveComponent("z-paging");
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_easycom_wd_navbar2 + _easycom_z_paging2 + _component_layout_default_uni + _component_global_ku_root)();
}
const _easycom_wd_navbar = () => "../../node-modules/wot-design-uni/components/wd-navbar/wd-navbar.js";
const _easycom_z_paging = () => "../../node-modules/z-paging/components/z-paging/z-paging.js";
if (!Math) {
  (_easycom_wd_navbar + _easycom_z_paging)();
}
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "detail",
  setup(__props) {
    const {
      opacity,
      handleScroll,
      textColor
    } = hooks_useNavbarScroll.useNavbarScroll({
      maxScrollDistance: 150,
      minOpacity: 0,
      maxOpacity: 1
    });
    const categoryId = common_vendor.ref("");
    const categoryName = common_vendor.ref("");
    const categoryCover = common_vendor.ref("");
    const categoryColor = common_vendor.ref("");
    const systemInfo = common_vendor.index.getSystemInfoSync();
    systemInfo.statusBarHeight || 0;
    const pagingRef = common_vendor.ref(null);
    const categoryConfig = {
      1: { name: "特色景点", cover: "https://picsum.photos/750/400?random=100", color: "#10b981" },
      2: { name: "酒店民宿", cover: "https://picsum.photos/750/400?random=101", color: "#6366f1" },
      3: { name: "城市书房", cover: "https://picsum.photos/750/400?random=102", color: "#f59e0b" },
      4: { name: "特色美食", cover: "https://picsum.photos/750/400?random=103", color: "#ef4444" },
      5: { name: "购物休闲", cover: "https://picsum.photos/750/400?random=104", color: "#ec4899" },
      6: { name: "文博场馆", cover: "https://picsum.photos/750/400?random=105", color: "#8b5cf6" },
      7: { name: "公园绿地", cover: "https://picsum.photos/750/400?random=106", color: "#22c55e" },
      8: { name: "文艺演出", cover: "https://picsum.photos/750/400?random=107", color: "#06b6d4" }
    };
    function generateList(page, pageSize) {
      const list = [];
      const start = (page - 1) * pageSize;
      for (let i = 0; i < pageSize; i++) {
        const index = start + i + 1;
        list.push({
          id: index,
          title: `${categoryName.value}景点${index}`,
          desc: "这里是一个简短的景点描述，介绍了该景点的特色和亮点，吸引游客前来参观体验。",
          distance: `${(Math.random() * 20).toFixed(1)}km`,
          price: Math.floor(Math.random() * 200) + 20,
          image: `https://picsum.photos/300/200?random=${100 + index}`
        });
      }
      return list;
    }
    const dataList = common_vendor.ref([]);
    function onQuery(page, pageSize) {
      setTimeout(() => {
        var _a;
        const list = generateList(page, pageSize);
        (_a = pagingRef.value) == null ? void 0 : _a.complete(list);
      }, 500);
    }
    function handleBack() {
      common_vendor.index.navigateBack();
    }
    function onItemClick(item) {
      common_vendor.index.navigateTo({
        url: `/pages/spot/detail?id=${item.id}`
      });
    }
    common_vendor.onLoad((options) => {
      if (options.id) {
        categoryId.value = options.id;
        const config = categoryConfig[options.id] || categoryConfig["1"];
        categoryName.value = config.name;
        categoryCover.value = config.cover;
        categoryColor.value = config.color;
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.unref(textColor),
        b: common_vendor.o(handleBack),
        c: common_vendor.unref(opacity),
        d: common_vendor.o(handleBack),
        e: common_vendor.p({
          bordered: false,
          title: "分类详情",
          ["custom-style"]: `background-color: rgba(255, 255, 255, ${common_vendor.unref(opacity)})!important;`,
          ["safe-area-inset-top"]: true,
          ["left-arrow"]: true,
          fixed: true
        }),
        f: common_vendor.unref(categoryCover),
        g: common_vendor.t(common_vendor.unref(categoryName)),
        h: common_vendor.f(common_vendor.unref(dataList), (item, k0, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.title),
            c: common_vendor.t(item.desc),
            d: common_vendor.t(item.distance),
            e: common_vendor.t(item.price),
            f: item.id,
            g: common_vendor.o(($event) => onItemClick(item), item.id)
          };
        }),
        i: common_vendor.sr(pagingRef, "5834d8f9-2,5834d8f9-1", {
          "k": "pagingRef"
        }),
        j: common_vendor.o(onQuery),
        k: common_vendor.o(common_vendor.unref(handleScroll)),
        l: common_vendor.o(($event) => common_vendor.isRef(dataList) ? dataList.value = $event : null),
        m: common_vendor.p({
          auto: true,
          ["page-size"]: 10,
          ["show-loading-more-when-reload"]: true,
          modelValue: common_vendor.unref(dataList)
        }),
        n: common_vendor.gei(_ctx, "")
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-5834d8f9"]]);
wx.createPage(MiniProgramPage);
