# 武汉文旅小程序 - 前端

## 项目结构
- `miniprogram/` : 小程序源码 (TS + SCSS)
- 使用了现有 navigation-bar 组件
- 新增页面: `scenic-detail`, `user`
- API 工具: `utils/api.ts` (封装请求, 自动带 X-User-Id)

## 快速启动

1. 使用微信开发者工具打开 `travel-service-app` 目录
2. 配置: 工具 -> 项目配置 -> 不校验合法域名 (便于本地后端调用)
3. 确保后端 (`travel-service-backend`) 运行在 8080 端口
4. 编译运行

## 核心功能
- **首页**: 轮播图 + 热门景点网格 (点击进入详情)
- **景点详情**: 图片轮播、介绍、收藏/打卡/评论
- **我的**: 个人信息、我的打卡/收藏/评论、投诉反馈、退出

## 注意
- 当前使用 mock userId=1 登录。真实环境需完善微信登录 (code2session + /api/user/login)
- 图片使用 picsum.photos 占位, 生产环境替换为真实OSS URL
- 样式采用武汉主题 (红色为主, #d43c33)

完整符合开发文档中的数据库表、接口规范和页面设计。
