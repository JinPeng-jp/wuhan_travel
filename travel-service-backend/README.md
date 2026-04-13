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
   - 运行 `src/main/resources/data.sql` 创建表和种子数据 (黄鹤楼、东湖等)

2. **启动后端**:
   ```bash
   cd travel-service-backend
   mvn spring-boot:run
   ```
   - 服务运行在 http://localhost:8080
   - API 前缀 `/api`

3. **主要接口** (符合开发文档):
   - `GET /api/banner/list` - 轮播图
   - `GET /api/scenic/hot` - 热门景点
   - `GET /api/scenic/detail/{id}` - 景点详情
   - `POST /api/scenic/favorite` - 切换收藏 (toggle)
   - `POST /api/scenic/checkin` - 打卡
   - `GET /api/comment/list?scenicId=1` - 评论列表
   - `POST /api/comment/add` - 发表评论
   - `GET /api/user/info` - 用户信息
   - `POST /api/user/login` - 登录 (openid)

使用 `X-User-Id` header 传递用户ID (小程序中自动附加)。

前端使用 `http://localhost:8080` 作为 base URL (可在小程序开发工具中配置不校验合法域名)。

## 技术栈
- Spring Boot 3.2 + MyBatis
- MySQL
- Lombok
- 统一 Result 包装器

种子数据包含5个武汉热门景点和3个banner。
