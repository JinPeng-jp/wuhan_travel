"use strict";
const common_vendor = require("../common/vendor.js");
function useNavbarScroll(options = {}) {
  const {
    maxScrollDistance = 200,
    minOpacity = 0,
    maxOpacity = 1,
    startBgColor = "#ffffff",
    endBgColor = "#ffffff"
  } = options;
  const scrollY = common_vendor.ref(0);
  const opacity = common_vendor.ref(minOpacity);
  const isScrolled = common_vendor.ref(false);
  const scrollProgress = common_vendor.ref(0);
  function handleScroll(e) {
    var _a;
    const scrollTop = ((_a = e.detail) == null ? void 0 : _a.scrollTop) || 0;
    scrollY.value = scrollTop;
    const progress = Math.min(scrollTop / maxScrollDistance, 1);
    scrollProgress.value = progress;
    opacity.value = minOpacity + (maxOpacity - minOpacity) * progress;
    isScrolled.value = scrollTop > 10;
  }
  const textColor = common_vendor.computed(() => {
    const progress = scrollProgress.value;
    const r = Math.round(255 * (1 - progress));
    const g = Math.round(255 * (1 - progress));
    const b = Math.round(255 * (1 - progress));
    return `rgb(${r}, ${g}, ${b})`;
  });
  common_vendor.onUnmounted(() => {
    scrollY.value = 0;
    opacity.value = minOpacity;
    isScrolled.value = false;
    scrollProgress.value = 0;
  });
  return {
    scrollY,
    opacity,
    isScrolled,
    scrollProgress,
    handleScroll,
    textColor
  };
}
exports.useNavbarScroll = useNavbarScroll;
