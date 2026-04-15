# 文旅管理端前端（Vue 3 + Vite + TypeScript + Element Plus）

## 开发

1. 先启动 MySQL 与后端 `travel-service-backend`（默认 `http://localhost:8080`）。
2. 在本目录执行：

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:5173`。Vite 已将 `/api` 代理到后端。

## 登录

默认账号与后端 `application.yml` 中 `admin.bootstrap` 一致（首次启动后端且 `admin_user` 为空时自动创建），一般为 **admin** / **admin123**。

## 构建

```bash
npm run build
```

产物在 `dist/`，可由 Nginx 等静态托管；生产环境需配置 HTTPS，并将后端 `admin.jwt.secret` 与 CORS 来源改为正式域名。
