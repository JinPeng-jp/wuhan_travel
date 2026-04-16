"use strict";
const common_vendor = require("../../common/vendor.js");
const hooks_useNavbarScroll = require("../../hooks/useNavbarScroll.js");
if (!Array) {
  const _easycom_wd_navbar2 = common_vendor.resolveComponent("wd-navbar");
  const _easycom_wd_input2 = common_vendor.resolveComponent("wd-input");
  const _easycom_wd_popup2 = common_vendor.resolveComponent("wd-popup");
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_easycom_wd_navbar2 + _easycom_wd_input2 + _easycom_wd_popup2 + _component_layout_default_uni + _component_global_ku_root)();
}
const _easycom_wd_navbar = () => "../../node-modules/wot-design-uni/components/wd-navbar/wd-navbar.js";
const _easycom_wd_input = () => "../../node-modules/wot-design-uni/components/wd-input/wd-input.js";
const _easycom_wd_popup = () => "../../node-modules/wot-design-uni/components/wd-popup/wd-popup.js";
if (!Math) {
  (_easycom_wd_navbar + _easycom_wd_input + _easycom_wd_popup)();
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
    const strategyDetail = common_vendor.ref({
      id: 1,
      title: "经开区一日游最佳路线推荐",
      coverImage: "https://picsum.photos/750/500?random=50",
      author: {
        name: "旅行达人小王",
        avatar: "https://picsum.photos/100/100?random=60",
        publishTime: "2026-04-08",
        readCount: 2368
      },
      content: `
    <p>🌟 今天给大家分享一条武汉经开区一日游的经典路线，适合周末亲子出游或朋友聚会～</p>
    
    <p>🕘 <strong>上午9:00</strong> - 设法山三国历史文化公园</p>
    <p>建议早点出发，避开人流高峰。公园免费开放，有大型三国主题雕塑群，非常适合拍照打卡。建议游览时间2小时。</p>
    
    <p>🕚 <strong>上午11:00</strong> - 汤湖图书馆</p>
    <p>被誉为"武汉最美图书馆"，临湖而建，设计感十足。馆内环境安静舒适，可以拍照阅读，非常出片！</p>
    
    <p>🕐 <strong>中午12:30</strong> - 午餐时间</p>
    <p>推荐附近的湘菜馆，地道的湖南风味。招牌菜剁椒鱼头必点，人均50元左右性价比很高。</p>
    
    <p>🕑 <strong>下午14:00</strong> - 龙灵山生态公园</p>
    <p>饭后消食最佳选择！公园很大，建议乘坐观光车游览。这里有武汉最大的户外帐篷区，周末经常有露营活动。</p>
    
    <p>🕓 <strong>下午16:00</strong> - 万达乐园</p>
    <p>如果带小朋友，这里是必去的！室内游乐场项目丰富，不受天气影响。门票建议提前网上购买，更优惠。</p>
    
    <p>🕕 <strong>傍晚18:00</strong> - 永旺梦乐城</p>
    <p>一天的最后一站，购物吃饭两不误。商圈很大，建议提前规划好要逛的品牌区域。</p>
    
    <p>📝 <strong>小贴士：</strong></p>
    <p>1. 建议自驾或打车出行，各个景点停车方便</p>
    <p>2. 带好防晒用品和饮用水</p>
    <p>3. 提前查看各景点开放时间</p>
    <p>4. 周末人流量大，建议错峰出行</p>
    
    <p>✨ 这就是今天的分享啦，有什么问题欢迎评论区留言～</p>
  `,
      stats: {
        likes: 328,
        favorites: 156,
        comments: 45,
        shares: 89
      },
      tags: ["经典必玩", "亲子游", "周末出行"]
    });
    const comments = common_vendor.ref([
      {
        id: 1,
        user: {
          name: "小明同学",
          avatar: "https://picsum.photos/100/100?random=70"
        },
        content: "周末刚去过，确实很不错！感谢分享路线～",
        time: "2小时前",
        likes: 12
      },
      {
        id: 2,
        user: {
          name: "吃货小分队",
          avatar: "https://picsum.photos/100/100?random=71"
        },
        content: "湘菜馆推荐哪家？我下次去试试",
        time: "5小时前",
        likes: 5
      },
      {
        id: 3,
        user: {
          name: "周末遛娃",
          avatar: "https://picsum.photos/100/100?random=72"
        },
        content: "收藏了！打算这个周末带孩子去玩",
        time: "昨天",
        likes: 8
      }
    ]);
    const isFavorite = common_vendor.ref(false);
    const showCommentPopup = common_vendor.ref(false);
    const commentText = common_vendor.ref("");
    function handleFavorite() {
      isFavorite.value = !isFavorite.value;
      strategyDetail.value.stats.favorites += isFavorite.value ? 1 : -1;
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
    function handleBack() {
      common_vendor.index.navigateBack();
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.unref(textColor),
        b: common_vendor.o(handleBack),
        c: common_vendor.unref(opacity),
        d: common_vendor.o(handleBack),
        e: common_vendor.p({
          bordered: false,
          ["custom-style"]: `background-color: rgba(255, 255, 255, ${common_vendor.unref(opacity)})!important;`,
          ["safe-area-inset-top"]: true,
          ["left-arrow"]: true,
          fixed: true
        }),
        f: common_vendor.unref(strategyDetail).coverImage,
        g: common_vendor.t(common_vendor.unref(strategyDetail).title),
        h: common_vendor.t(common_vendor.unref(strategyDetail).author.publishTime),
        i: common_vendor.unref(strategyDetail).content,
        j: common_vendor.t(common_vendor.unref(strategyDetail).stats.comments),
        k: common_vendor.f(common_vendor.unref(comments), (comment, k0, i0) => {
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
        l: common_vendor.o(
          //@ts-ignore
          (...args) => common_vendor.unref(handleScroll) && common_vendor.unref(handleScroll)(...args)
        ),
        m: common_vendor.n(common_vendor.unref(isFavorite) ? "text-yellow-500" : "text-_a_var_a_--jk-text-tertiary_a__a_"),
        n: common_vendor.o(handleFavorite),
        o: common_vendor.o(handleCheckIn),
        p: common_vendor.o(showCommentBox),
        q: common_vendor.o(closeCommentPopup),
        r: common_vendor.o(submitComment),
        s: common_vendor.o(($event) => common_vendor.isRef(commentText) ? commentText.value = $event : null),
        t: common_vendor.p({
          type: "text",
          placeholder: "说点什么...",
          autofocus: true,
          maxlength: 200,
          ["show-word-limit"]: true,
          ["no-border"]: true,
          modelValue: common_vendor.unref(commentText)
        }),
        v: common_vendor.o(closeCommentPopup),
        w: common_vendor.o(($event) => common_vendor.isRef(showCommentPopup) ? showCommentPopup.value = $event : null),
        x: common_vendor.p({
          position: "bottom",
          ["safe-area-inset-bottom"]: true,
          ["custom-style"]: "border-radius: 32rpx 32rpx 0 0; padding-bottom: 0;",
          modelValue: common_vendor.unref(showCommentPopup)
        }),
        y: common_vendor.gei(_ctx, "")
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-0007bdbf"]]);
wx.createPage(MiniProgramPage);
