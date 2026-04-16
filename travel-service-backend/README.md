# 武汉文旅小程序 - 后端

## 若小程序请求 `/api/user/checkins` 等返回 404

说明当前 **8080 端口上的进程不是本项目的最新代码**（常见：旧版 Spring Boot 仍在运行、或其它软件占用 8080）。

1. 结束占用 8080 的进程（任务管理器或 `netstat -ano | findstr 8080` 后 `taskkill /PID ...`）。
2. 在本目录执行：`mvn clean package -DskipTests` 然后 `mvn spring-boot:run`。
3. 浏览器访问：`http://localhost:8080/api/user/ping`  
   正常应返回 JSON：`code` 为 `0`，`data` 为 `travel-service-backend-ok`。

---

## 快速启动

1. **数据库**:
   - 创建数据库 `travel_db`
   - **全新库**：运行 `src/main/resources/data.sql` 创建表和种子数据（景点 + 多品类 POI 等）。
   - **已有旧库**：按顺序执行 `src/main/resources/db/poi-phase1-incremental.sql` → `poi-phase2-category-seed.sql` → `poi-phase3-social-schema.sql`（phase3 前需保证 `favorite.poi_id` 均已回填，见 `docs/10-POI多品类与数据字典.md`）。若库内主表仍为旧名 **`poi`**，再执行 **`poi-phase4-rename-poi-to-poi-spot.sql`** 与代码中的 `poi_spot` 对齐。

2. **启动后端**:
   ```bash
   cd travel-service-backend
   mvn spring-boot:run
   ```
   - 服务运行在 http://localhost:8080
   - API 前缀 `/api`

3. **接口与数据模型文档**（分册）：仓库 [`docs/README.md`](../docs/README.md)；已实现用户侧接口见 [`docs/04-接口设计-用户侧已实现.md`](../docs/04-接口设计-用户侧已实现.md)；规划中的 POI/首页/地图等见 [`docs/09-接口设计-新功能-详细.md`](../docs/09-接口设计-新功能-详细.md)。

4. **主要接口** (符合当前代码与存量文档):
   - `GET /api/banner/list` - 轮播图
   - `GET /api/scenic/hot` - 热门景点
   - `GET /api/scenic/detail/{id}` - 景点详情
   - `POST /api/scenic/favorite` - 切换收藏 (toggle)
   - `POST /api/scenic/checkin` - 打卡
   - `GET /api/poi/list?categoryCode=HOTEL` - 多品类 POI 列表（`FOOD`、`LIBRARY`、`SHOP`、`MUSEUM`、`PARK`、`SHOW` 等）
   - `GET /api/poi/detail/{id}` - POI 详情（轮播图、收藏数、介绍等）
   - `POST /api/poi/favorite`、`POST /api/poi/checkin` - POI 收藏/打卡
   - `GET /api/comment/list?scenicId=` 或 `?poiId=` - 评论列表
   - `POST /api/comment/add` - 发表评论（body 可含 `scenicId` 或 `poiId`）
   - `GET /api/user/info` - 用户信息
   - `POST /api/user/login` - 登录 (openid)

使用 `X-User-Id` header 传递用户ID (小程序中自动附加)。

前端使用 `http://localhost:8080` 作为 base URL (可在小程序开发工具中配置不校验合法域名)。

---

## 管理端 API（`/api/admin`，JWT）

与小程序鉴权独立：请求头 `Authorization: Bearer <accessToken>`（登录接口除外）。

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/admin/auth/login` | body: `username`, `password` |
| GET | `/api/admin/me` | 当前管理员信息 |
| GET | `/api/admin/scenic/page` | 分页：`page`,`size`,`keyword`,`isHot`,`status` |
| GET | `/api/admin/scenic/{id}` | 详情（含下架） |
| POST | `/api/admin/scenic` | 新建 |
| PUT | `/api/admin/scenic/{id}` | 更新 |
| PATCH | `/api/admin/scenic/{id}/status` | body: `{ "status": 0\|1 }` |
| PATCH | `/api/admin/scenic/{id}/hot` | body: `{ "isHot": 0\|1 }` |
| DELETE | `/api/admin/scenic/{id}` | 无用户数据时物理删除，否则报错 |

**默认管理员**（仅当 `admin_user` 表为空且 `admin.bootstrap.enabled=true` 时自动创建，密码见 `application.yml` 中 `admin.bootstrap.password`，默认 `admin` / `admin123`）。生产环境请关闭 bootstrap 并修改 `admin.jwt.secret`。

管理端前端仓库目录：`../travel-service-frontend`，开发时 `npm run dev`（默认 `http://localhost:5173`，已配置代理到本后端）。

## 技术栈
- Spring Boot 3.2 + MyBatis
- MySQL
- Lombok
- 统一 Result 包装器

种子数据包含多个武汉景点示例和 3 个 banner。
