Component({
  data: {
    selected: 0,
    hidden: false,
    /** 放在 custom-tab-bar/icons 下，避免无效占位图与上传「未引用资源」被忽略 */
    icons: {
      home: '/custom-tab-bar/icons/tab-home.png',
      homeOn: '/custom-tab-bar/icons/tab-home-active.png',
      map: '/custom-tab-bar/icons/tab-map.png',
      mapOn: '/custom-tab-bar/icons/tab-map-active.png',
      user: '/custom-tab-bar/icons/tab-user.png',
      userOn: '/custom-tab-bar/icons/tab-user-active.png',
    },
  },
  methods: {
    switchTab(e: any) {
      const { index, path } = e.currentTarget.dataset;
      this.setData({ selected: index });
      wx.switchTab({ url: path });
    }
  }
});
