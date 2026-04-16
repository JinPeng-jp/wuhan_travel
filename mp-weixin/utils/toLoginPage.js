"use strict";
const common_vendor = require("../common/vendor.js");
const utils_index = require("./index.js");
const utils_debounce = require("./debounce.js");
const LOGIN_PAGE = "/pages/login/index";
const toLoginPage = utils_debounce.debounce((options = {}) => {
  const { mode = "navigateTo", queryString = "" } = options;
  const url = `${LOGIN_PAGE}${queryString}`;
  const currentPage = utils_index.getLastPage();
  const currentPath = `/${currentPage.route}`;
  if (currentPath === LOGIN_PAGE) {
    return;
  }
  if (mode === "navigateTo") {
    common_vendor.index.navigateTo({ url });
  } else {
    common_vendor.index.reLaunch({ url });
  }
}, 500);
exports.toLoginPage = toLoginPage;
