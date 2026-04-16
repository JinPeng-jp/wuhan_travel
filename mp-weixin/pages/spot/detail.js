"use strict";
const common_vendor = require("../../common/vendor.js");
const hooks_useNavbarScroll = require("../../hooks/useNavbarScroll.js");
if (!Array) {
  const _easycom_wd_navbar2 = common_vendor.resolveComponent("wd-navbar");
  const _easycom_wd_swiper2 = common_vendor.resolveComponent("wd-swiper");
  const _easycom_wd_input2 = common_vendor.resolveComponent("wd-input");
  const _easycom_wd_popup2 = common_vendor.resolveComponent("wd-popup");
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_easycom_wd_navbar2 + _easycom_wd_swiper2 + _easycom_wd_input2 + _easycom_wd_popup2 + _component_layout_default_uni + _component_global_ku_root)();
}
const _easycom_wd_navbar = () => "../../node-modules/wot-design-uni/components/wd-navbar/wd-navbar.js";
const _easycom_wd_swiper = () => "../../node-modules/wot-design-uni/components/wd-swiper/wd-swiper.js";
const _easycom_wd_input = () => "../../node-modules/wot-design-uni/components/wd-input/wd-input.js";
const _easycom_wd_popup = () => "../../node-modules/wot-design-uni/components/wd-popup/wd-popup.js";
if (!Math) {
  (_easycom_wd_navbar + _easycom_wd_swiper + _easycom_wd_input + _easycom_wd_popup)();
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
      maxOpacity: 1,
      startBgColor: "#ffffff",
      endBgColor: "#ffffff"
    });
    common_vendor.ref(null);
    const swiperList = common_vendor.ref([
      { value: "https://picsum.photos/750/500?random=200", text: "景点全景" },
      { value: "https://picsum.photos/750/500?random=201", text: "景点一角" },
      { value: "https://picsum.photos/750/500?random=202", text: "景点夜景" },
      { value: "https://picsum.photos/750/500?random=203", text: "景点特写" }
    ]);
    const current = common_vendor.ref(0);
    const spotDetail = common_vendor.ref({
      id: 1,
      title: "设法山三国历史文化公园",
      coverImage: "https://picsum.photos/750/500?random=200",
      desc: "设法山三国历史文化公园是一座以三国文化为主题的大型公园，位于武汉经济技术开发区，是体验三国文化的绝佳去处。公园内有多处三国主题雕塑群，非常适合拍照打卡。",
      openTime: "09:00 - 18:00（周一至周日）",
      ticket: "免���开放",
      address: "武汉经济技术开发区设法山路",
      distance: "3.2km",
      phone: "027-88888888",
      content: `
    <p>🌟 <strong>景点简介</strong></p>
    <p>设法山三国历史文化公园占地面积广阔，是一座集历史文化、休闲娱乐为一体的大型主题公园。公园以三国时期的历史文化为主题，通过精美的雕塑和建筑，展现了三国时期的辉煌历史。</p>
    
    <p>🏛️ <strong>主要景点</strong></p>
    <p>公园内有大型三国主题雕塑群，包括刘备、关羽、张飞桃园三结义场景，赤壁之战大型浮雕墙，以及各路三国名将的雕塑。这里是拍照打卡的最佳地点，也是了解三国文化的好去处。</p>
    
    <p>🌳 <strong>生态环境</strong></p>
    <p>公园绿化覆盖率极高，种植了各种名贵树种，设置了多处休闲亭和观景台。游客可以在这里散步、骑行、休闲娱乐，感受大自然的魅力。</p>
    
    <p>📸 <strong>拍照攻略</strong></p>
    <p>建议上午9点前或下午4点后前往，光线柔和，适合拍照。三国主题雕塑群是必打卡点，建议穿古装或汉服拍照更出片。</p>
    
    <p>🚗 <strong>交通指南</strong></p>
    <p>地铁3号线到体育中心站，换乘公交351路到设法山路站下车。自驾游客可将车辆停放在公园停车场，前2小时免费。</p>
    
    <p>💡 <strong>小贴士</strong></p>
    <p>1. 建议游玩时间2-3小时</p>
    <p>2. 带好防晒用品和饮用水</p>
    <p>3. 公园内有多个小吃摊和休息区</p>
    <p>4. 周末人流量较大，建议错峰出行</p>
  `,
      stats: {
        likes: 1256,
        favorites: 568,
        comments: 89
      }
    });
    const isFavorite = common_vendor.ref(false);
    const comments = common_vendor.ref([
      {
        id: 1,
        user: {
          name: "旅行爱好者",
          avatar: "https://picsum.photos/100/100?random=300"
        },
        content: "周末刚去过，公园很大，三国雕塑很震撼！拍照特别出片，推荐大家去打卡～",
        time: "2小时前",
        likes: 45
      },
      {
        id: 2,
        user: {
          name: "历史迷",
          avatar: "https://picsum.photos/100/100?random=301"
        },
        content: "作为三国迷，这里简直是天堂！雕像做工精细，文化氛围浓厚。",
        time: "5小时前",
        likes: 23
      },
      {
        id: 3,
        user: {
          name: "摄影达人",
          avatar: "https://picsum.photos/100/100?random=302"
        },
        content: "光线好的话特别适合拍照，建议下午去，夕阳下的雕塑群太美了！",
        time: "昨天",
        likes: 67
      }
    ]);
    const showCommentPopup = common_vendor.ref(false);
    const commentText = common_vendor.ref("");
    function showCommentBox() {
      showCommentPopup.value = true;
    }
    function closeCommentPopup() {
      showCommentPopup.value = false;
      commentText.value = "";
    }
    function submitComment() {
      if (!commentText.value.trim()) {
        common_vendor.index.showToast({ title: "请输入评论内容", icon: "none" });
        return;
      }
      common_vendor.index.showToast({
        title: "评论发布成功",
        icon: "success"
      });
      commentText.value = "";
      showCommentPopup.value = false;
    }
    function handleCommentLike(comment) {
      comment.likes++;
    }
    function handleFavorite() {
      isFavorite.value = !isFavorite.value;
      spotDetail.value.stats.favorites += isFavorite.value ? 1 : -1;
      common_vendor.index.showToast({
        title: isFavorite.value ? "收藏成功" : "取消收藏",
        icon: "none"
      });
    }
    function handleCheckIn() {
      common_vendor.index.showToast({
        title: "打卡成功",
        icon: "success"
      });
    }
    function handleBack() {
      common_vendor.index.navigateBack();
    }
    function handleCall() {
      common_vendor.index.makePhoneCall({
        phoneNumber: spotDetail.value.phone
      });
    }
    function handleNavigate() {
      common_vendor.index.showToast({
        title: "正在打开地图导航",
        icon: "none"
      });
    }
    function onSwiperClick(e) {
      common_vendor.index.showToast({
        title: `查看第 ${e.index + 1} 张图片`,
        icon: "none"
      });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.unref(textColor),
        b: common_vendor.o(handleBack),
        c: common_vendor.unref(opacity),
        d: common_vendor.o(handleBack),
        e: common_vendor.p({
          bordered: false,
          title: "景点详情",
          ["custom-style"]: `background-color: rgba(255, 255, 255, ${common_vendor.unref(opacity)})!important;`,
          ["safe-area-inset-top"]: true,
          ["left-arrow"]: true,
          fixed: true
        }),
        f: common_vendor.o(onSwiperClick),
        g: common_vendor.o(($event) => common_vendor.isRef(current) ? current.value = $event : null),
        h: common_vendor.p({
          list: common_vendor.unref(swiperList),
          autoplay: false,
          ["indicator-position"]: "bottom",
          ["image-mode"]: "aspectFill",
          height: "500rpx",
          current: common_vendor.unref(current)
        }),
        i: common_vendor.t(common_vendor.unref(spotDetail).title),
        j: common_vendor.t(common_vendor.unref(spotDetail).desc),
        k: common_vendor.t(common_vendor.unref(spotDetail).openTime),
        l: common_vendor.t(common_vendor.unref(spotDetail).ticket),
        m: common_vendor.t(common_vendor.unref(spotDetail).address),
        n: common_vendor.t(common_vendor.unref(spotDetail).distance),
        o: common_vendor.o(handleNavigate),
        p: common_vendor.o(handleCall),
        q: common_vendor.unref(spotDetail).content,
        r: common_vendor.t(common_vendor.unref(spotDetail).stats.comments),
        s: common_vendor.f(common_vendor.unref(comments), (comment, k0, i0) => {
          return {
            a: comment.user.avatar,
            b: common_vendor.t(comment.user.name),
            c: common_vendor.t(comment.time),
            d: common_vendor.t(comment.content),
            e: common_vendor.t(comment.likes),
            f: common_vendor.o(($event) => handleCommentLike(comment), comment.id),
            g: comment.id
          };
        }),
        t: common_vendor.o(
          //@ts-ignore
          (...args) => common_vendor.unref(handleScroll) && common_vendor.unref(handleScroll)(...args)
        ),
        v: common_vendor.n(common_vendor.unref(isFavorite) ? "text-yellow-500" : "text-_a_var_a_--jk-text-tertiary_a__a_"),
        w: common_vendor.o(handleFavorite),
        x: common_vendor.o(handleCheckIn),
        y: common_vendor.o(showCommentBox),
        z: common_vendor.o(closeCommentPopup),
        A: common_vendor.o(submitComment),
        B: common_vendor.o(($event) => common_vendor.isRef(commentText) ? commentText.value = $event : null),
        C: common_vendor.p({
          type: "text",
          placeholder: "说点什么...",
          autofocus: true,
          maxlength: 200,
          ["show-word-limit"]: true,
          ["no-border"]: true,
          modelValue: common_vendor.unref(commentText)
        }),
        D: common_vendor.o(closeCommentPopup),
        E: common_vendor.o(($event) => common_vendor.isRef(showCommentPopup) ? showCommentPopup.value = $event : null),
        F: common_vendor.p({
          position: "bottom",
          ["safe-area-inset-bottom"]: true,
          ["custom-style"]: "border-radius: 32rpx 32rpx 0 0; padding-bottom: 0;",
          modelValue: common_vendor.unref(showCommentPopup)
        }),
        G: common_vendor.gei(_ctx, "")
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-32633738"]]);
wx.createPage(MiniProgramPage);
