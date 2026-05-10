Component({
  data: {
    selected: 0,
    hidden: false,
    icons: {
      home: '/custom-tab-bar/icons/tab-home.png',
      homeOn: '/custom-tab-bar/icons/tab-home-active.png',
      map: '/custom-tab-bar/icons/tab-map.png',
      mapOn: '/custom-tab-bar/icons/tab-map-active.png',
      ai: '/custom-tab-bar/icons/tab-ai.png',
      aiOn: '/custom-tab-bar/icons/tab-ai-active.png',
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
