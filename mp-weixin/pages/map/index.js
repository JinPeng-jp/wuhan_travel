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
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_component_layout_default_uni + _component_global_ku_root)();
}
const centerLatitude = 30.482;
const centerLongitude = 114.08;
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent(__spreadProps(__spreadValues({}, {
  name: "MapPage"
}), {
  __name: "index",
  setup(__props) {
    const categories = common_vendor.ref([
      { text: "全部", id: 0, iconPath: "/static/marker/icon-scenic.svg" },
      { text: "特色景点", id: 1, iconPath: "/static/marker/icon-scenic.svg" },
      { text: "酒店民宿", id: 2, iconPath: "/static/marker/icon-hotel.svg" },
      { text: "城市书房", id: 3, iconPath: "/static/marker/icon-book.svg" },
      { text: "特色美食", id: 4, iconPath: "/static/marker/icon-food.svg" },
      { text: "购物休闲", id: 5, iconPath: "/static/marker/icon-shop.svg" },
      { text: "文博场馆", id: 6, iconPath: "/static/marker/icon-museum.svg" },
      { text: "公园绿地", id: 7, iconPath: "/static/marker/icon-park.svg" },
      { text: "文艺演出", id: 8, iconPath: "/static/marker/icon-show.svg" }
    ]);
    const currentCategory = common_vendor.ref(0);
    const mapMarkers = common_vendor.ref([
      { id: 1, name: "设法山三国历史文化公园", lat: 30.485, lng: 114.08, category: 1 },
      { id: 2, name: "武汉万达乐园", lat: 30.478, lng: 114.09, category: 1 },
      { id: 3, name: "汤湖图书馆", lat: 30.482, lng: 114.07, category: 3 },
      { id: 4, name: "龙灵山生态公园", lat: 30.49, lng: 114.05, category: 7 },
      { id: 5, name: "经开区文化馆", lat: 30.48, lng: 114.085, category: 6 },
      { id: 6, name: "金色港湾酒店", lat: 30.475, lng: 114.075, category: 2 },
      { id: 7, name: "湘菜馆", lat: 30.483, lng: 114.082, category: 4 },
      { id: 8, name: "体育中心", lat: 30.477, lng: 114.088, category: 1 },
      { id: 9, name: "永旺梦乐城", lat: 30.479, lng: 114.092, category: 5 },
      { id: 10, name: "汤湖戏院", lat: 30.481, lng: 114.068, category: 8 }
    ]);
    const mapMarkersFormatted = common_vendor.computed(() => {
      const filtered = currentCategory.value === 0 ? mapMarkers.value : mapMarkers.value.filter((item) => item.category === currentCategory.value);
      return filtered.map((item) => {
        const categoryInfo = categories.value.find((c) => c.id === item.category) || categories.value[0];
        return {
          id: item.id,
          latitude: item.lat,
          longitude: item.lng,
          width: 44,
          height: 56,
          iconPath: categoryInfo.iconPath,
          title: item.name,
          category: item.category,
          name: item.name
        };
      });
    });
    const selectedMarker = common_vendor.ref(null);
    const mapCtx = common_vendor.ref(null);
    function onCategoryClick(item) {
      currentCategory.value = item.id;
      selectedMarker.value = null;
    }
    function onMapReady() {
      mapCtx.value = common_vendor.index.createMapContext("mainMap");
    }
    function onMarkerTap(e) {
      var _a;
      const markerId = (_a = e.detail) == null ? void 0 : _a.markerId;
      if (markerId !== void 0) {
        selectedMarker.value = mapMarkers.value.find((m) => m.id === markerId) || null;
      }
    }
    function onMapTap() {
    }
    function clearSelection() {
      selectedMarker.value = null;
    }
    function onLocationClick() {
      common_vendor.index.getLocation({
        type: "gcj02",
        success: (res) => {
          var _a;
          (_a = mapCtx.value) == null ? void 0 : _a.moveToLocation({
            latitude: res.latitude,
            longitude: res.longitude
          });
        },
        fail: () => {
          common_vendor.index.showToast({ title: "定位失败，请检查权限", icon: "none" });
        }
      });
    }
    function onNavigate(marker) {
      common_vendor.index.openLocation({
        latitude: marker.lat,
        longitude: marker.lng,
        name: marker.name
      });
    }
    return (_ctx, _cache) => {
      var _a;
      return common_vendor.e({
        a: centerLatitude,
        b: centerLongitude,
        c: common_vendor.unref(mapMarkersFormatted),
        d: common_vendor.o(onMapReady),
        e: common_vendor.o(onMarkerTap),
        f: common_vendor.o(onMapTap),
        g: common_vendor.o(onLocationClick),
        h: common_vendor.f(common_vendor.unref(categories), (item, k0, i0) => {
          return {
            a: common_vendor.t(item.text),
            b: item.id,
            c: common_vendor.unref(currentCategory) === item.id ? 1 : "",
            d: common_vendor.o(($event) => onCategoryClick(item), item.id)
          };
        }),
        i: common_vendor.unref(selectedMarker)
      }, common_vendor.unref(selectedMarker) ? {
        j: common_vendor.t(common_vendor.unref(selectedMarker).name),
        k: common_vendor.t((_a = common_vendor.unref(categories).find((c) => c.id === common_vendor.unref(selectedMarker).category)) == null ? void 0 : _a.text),
        l: common_vendor.o(($event) => onNavigate(common_vendor.unref(selectedMarker))),
        m: common_vendor.o(clearSelection),
        n: common_vendor.o(() => {
        })
      } : {}, {
        o: common_vendor.gei(_ctx, "")
      });
    };
  }
}));
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-ebfe0c06"]]);
wx.createPage(MiniProgramPage);
