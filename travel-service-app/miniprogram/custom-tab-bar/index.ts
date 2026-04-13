Component({
  data: {
    selected: 0,
    hidden: false
  },
  methods: {
    switchTab(e: any) {
      const { index, path } = e.currentTarget.dataset;
      this.setData({ selected: index });
      wx.switchTab({ url: path });
    }
  }
});
