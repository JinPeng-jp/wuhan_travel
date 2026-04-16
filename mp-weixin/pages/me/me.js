"use strict";
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const common_vendor = require("../../common/vendor.js");
require("../../store/index.js");
const store_token = require("../../store/token.js");
const store_user = require("../../store/user.js");
if (!Array) {
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_component_layout_default_uni + _component_global_ku_root)();
}
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "me",
  setup(__props) {
    const userStore = store_user.useUserStore();
    const tokenStore = store_token.useTokenStore();
    const { userInfo } = common_vendor.storeToRefs(userStore);
    const menuItems = common_vendor.ref([
      { id: 1, icon: "i-solar-file-text-bold", text: "我的打卡", badge: 0, path: "/pages/me/orders" },
      { id: 2, icon: "i-solar-chat-round-bold", text: "我的评论", badge: 0, path: "/pages/me/comments" },
      { id: 3, icon: "i-solar-heart-bold", text: "我的收藏", badge: 0, path: "/pages/me/favorites" },
      { id: 4, icon: "i-solar-headphones-round-bold", text: "投诉反馈", badge: 0, path: "/pages/me/feedback" }
    ]);
    const userData = common_vendor.ref({
      username: "游客用户",
      avatar: "https://picsum.photos/200",
      stats: {
        favorites: 12,
        comments: 5,
        views: 128
      }
    });
    const isLoggedIn = common_vendor.computed(() => {
      var _a;
      return !!((_a = userInfo.value) == null ? void 0 : _a.username);
    });
    function handleLogin() {
      return __async(this, null, function* () {
        yield tokenStore.wxLogin();
      });
    }
    function onMenuClick(item) {
      if (!isLoggedIn.value) {
        common_vendor.index.showToast({ title: "请先登录", icon: "none" });
        return;
      }
      common_vendor.index.navigateTo({ url: item.path });
    }
    function handleLogout() {
      common_vendor.index.showModal({
        title: "提示",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            store_token.useTokenStore().logout();
            common_vendor.index.showToast({ title: "已退出登录", icon: "success" });
          }
        }
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: !common_vendor.unref(isLoggedIn)
      }, !common_vendor.unref(isLoggedIn) ? {
        b: common_vendor.o(handleLogin)
      } : {
        c: common_vendor.unref(userInfo).avatar || common_vendor.unref(userData).avatar,
        d: common_vendor.t(common_vendor.unref(userInfo).nickname || common_vendor.unref(userInfo).username),
        e: common_vendor.t(common_vendor.unref(userInfo).id || "10086")
      }, {
        f: common_vendor.t(common_vendor.unref(isLoggedIn) ? common_vendor.unref(userData).stats.favorites : "0"),
        g: common_vendor.t(common_vendor.unref(isLoggedIn) ? common_vendor.unref(userData).stats.comments : "0"),
        h: common_vendor.t(common_vendor.unref(isLoggedIn) ? common_vendor.unref(userData).stats.views : "0"),
        i: common_vendor.f(common_vendor.unref(menuItems), (item, k0, i0) => {
          return common_vendor.e({
            a: common_vendor.n(item.icon),
            b: common_vendor.t(item.text),
            c: item.badge > 0
          }, item.badge > 0 ? {
            d: common_vendor.t(item.badge)
          } : {}, {
            e: item.id,
            f: common_vendor.o(($event) => onMenuClick(item), item.id)
          });
        }),
        j: common_vendor.unref(isLoggedIn)
      }, common_vendor.unref(isLoggedIn) ? {
        k: common_vendor.o(handleLogout)
      } : {}, {
        l: common_vendor.gei(_ctx, "")
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-371b06ea"]]);
wx.createPage(MiniProgramPage);
