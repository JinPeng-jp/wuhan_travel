"use strict";
const common_vendor = require("../../common/vendor.js");
const hooks_useNavbarScroll = require("../../hooks/useNavbarScroll.js");
if (!Array) {
  const _easycom_wd_navbar2 = common_vendor.resolveComponent("wd-navbar");
  const _easycom_wd_calendar_view2 = common_vendor.resolveComponent("wd-calendar-view");
  const _component_layout_default_uni = common_vendor.resolveComponent("layout-default-uni");
  const _component_global_ku_root = common_vendor.resolveComponent("global-ku-root");
  (_easycom_wd_navbar2 + _easycom_wd_calendar_view2 + _component_layout_default_uni + _component_global_ku_root)();
}
const _easycom_wd_navbar = () => "../../node-modules/wot-design-uni/components/wd-navbar/wd-navbar.js";
const _easycom_wd_calendar_view = () => "../../node-modules/wot-design-uni/components/wd-calendar-view/wd-calendar-view.js";
if (!Math) {
  (_easycom_wd_navbar + _easycom_wd_calendar_view)();
}
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const {
      handleScroll
    } = hooks_useNavbarScroll.useNavbarScroll({
      maxScrollDistance: 150,
      minOpacity: 0,
      maxOpacity: 1
    });
    const systemInfo = common_vendor.index.getSystemInfoSync();
    systemInfo.statusBarHeight || 0;
    const calendarValue = common_vendor.ref(Date.now());
    const allActivities = common_vendor.ref([
      {
        id: 1,
        date: 15,
        title: "春季赏花节",
        description: "武汉经开区春季赏花节盛大开幕，邀您共赏樱花、桃花、油菜花",
        location: "龙灵山生态公园",
        image: "https://picsum.photos/300/200?random=10"
      },
      {
        id: 2,
        date: 18,
        title: "非遗文化展",
        description: "展示汉绣、面塑、剪纸等武汉本地非遗项目",
        location: "武汉经开区文化馆",
        image: "https://picsum.photos/300/200?random=11"
      },
      {
        id: 3,
        date: 20,
        title: "美食文化节",
        description: "品尝武汉特色小吃，感受舌尖上的经开",
        location: "设法山三国遗址公园",
        image: "https://picsum.photos/300/200?random=12"
      },
      {
        id: 4,
        date: 22,
        title: "亲子户外活动",
        description: "户外写生、亲子运动会，让孩子在自然中成长",
        location: "硃山生态公园",
        image: "https://picsum.photos/300/200?random=13"
      },
      {
        id: 5,
        date: 25,
        title: "夜游灯光秀",
        description: "夜幕下的经开，璀璨灯光照亮您的夜生活",
        location: "南太子湖创新谷",
        image: "https://picsum.photos/300/200?random=14"
      },
      {
        id: 6,
        date: 28,
        title: "民俗表演",
        description: "舞龙舞狮、采莲船等传统民俗表演",
        location: "武汉体育中心",
        image: "https://picsum.photos/300/200?random=15"
      }
    ]);
    const eventDates = common_vendor.computed(() => {
      return new Set(allActivities.value.map((item) => item.date));
    });
    function formatter(day) {
      const date = new Date(day.date);
      const dayNum = date.getDate();
      if (eventDates.value.has(dayNum)) {
        day.bottomInfo = "有活动";
      }
      return day;
    }
    function onCalendarChange(e) {
      calendarValue.value = e.value;
    }
    const currentActivities = common_vendor.computed(() => {
      if (!calendarValue.value)
        return allActivities.value;
      const selectedDate = new Date(calendarValue.value);
      const selectedDay = selectedDate.getDate();
      return allActivities.value.filter((item) => item.date === selectedDay);
    });
    const selectedDateText = common_vendor.computed(() => {
      if (!calendarValue.value)
        return "全部活动";
      const date = new Date(calendarValue.value);
      return `${date.getMonth() + 1}月${date.getDate()}日活动`;
    });
    function handleBack() {
      common_vendor.index.navigateBack();
    }
    function onActivityClick(item) {
      common_vendor.index.showToast({
        title: `查看活动: ${item.title}`,
        icon: "none"
      });
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(handleBack),
        b: common_vendor.p({
          bordered: false,
          title: "活动日历",
          ["safe-area-inset-top"]: true,
          placeholder: true,
          ["left-arrow"]: true,
          fixed: true
        }),
        c: common_vendor.o(onCalendarChange),
        d: common_vendor.o(($event) => common_vendor.isRef(calendarValue) ? calendarValue.value = $event : null),
        e: common_vendor.p({
          formatter,
          ["first-day-of-week"]: 1,
          modelValue: common_vendor.unref(calendarValue)
        }),
        f: common_vendor.t(common_vendor.unref(selectedDateText)),
        g: common_vendor.t(common_vendor.unref(currentActivities).length),
        h: common_vendor.unref(currentActivities).length > 0
      }, common_vendor.unref(currentActivities).length > 0 ? {
        i: common_vendor.f(common_vendor.unref(currentActivities), (item, k0, i0) => {
          return {
            a: item.image,
            b: common_vendor.t(item.title),
            c: common_vendor.t(item.description),
            d: common_vendor.t(item.location),
            e: item.id,
            f: common_vendor.o(($event) => onActivityClick(item), item.id)
          };
        })
      } : {}, {
        j: common_vendor.o(
          //@ts-ignore
          (...args) => common_vendor.unref(handleScroll) && common_vendor.unref(handleScroll)(...args)
        ),
        k: common_vendor.gei(_ctx, "")
      });
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-03f4b073"]]);
wx.createPage(MiniProgramPage);
