# POI 多品类模型与数据字典

> 与 `travel-service-backend/src/main/resources/data.sql`、`db/poi-phase1-incremental.sql`、`db/poi-phase2-category-seed.sql` 保持一致。  
> **价格、开放时间、电话等**：种子数据为便于联调的**演示整理**，业务上须以各主体官网、现场公示及监管要求为准，并定期在 `data_source` 字段留痕审计。

## 1. 业务背景

「玩转武汉」下各品类（景点、酒店、美食、城市书房等）在 C 端列表上结构相似（图、标题、一句话、地址、价格/免费、距离），但**履约要素不同**：

| 品类 | 用户决策关键 | 典型扩展字段 |
|------|----------------|----------------|
| 景点 | 门票政策、游玩时长、客流 | 已由 `scenic_spot` + 同步 `poi_spot` 承担 |
| 酒店民宿 | 星级/品牌、入离店、停车、预订渠道 | `poi_profile_hotel` |
| 特色美食 | 菜系、人均、招牌菜、营业时间 | `poi_profile_food` |
| 城市书房/馆 | 馆级、入馆方式、开放时段、座席 | `poi_profile_library` |

因此采用 **`poi_spot` 统一主表**（与 `scenic_spot` 同为「实体_类型」全小写命名）**+ 品类扩展表（1:1）**：避免一张「万能表」字段稀疏难维护，又保留列表/地图的公共查询路径。

## 2. 表级说明

### 2.1 `poi_category`（品类字典）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint PK | 主键 |
| `code` | varchar(32) UK | 稳定业务码：`SCENIC`/`HOTEL`/`FOOD`/`LIBRARY`/…，与小程序 `categoryCode` 一致 |
| `name` | varchar(64) | 展示名称 |
| `icon_key` / `icon_url` / `map_icon_url` | 可选 | 首页 icon、地图 marker 图标 |
| `sort_order` | int | 首页横向滑动排序 |
| `status` | tinyint | 1 启用 0 停用 |

### 2.2 `poi_spot`（统一点位主表）

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | bigint PK | POI 主键；小程序 `poi-detail`、后续收藏迁移均用它 |
| `category_id` | bigint FK | 指向 `poi_category.id` |
| `name` | varchar(100) | 列表标题 |
| `location` | varchar(200) | 详细地址（门牌/楼层） |
| `short_address` | varchar(50) | 行政区/商圈简写，卡片上与距离并列展示 |
| `short_intro` | varchar(255) | 一句话卖点（卡片灰字） |
| `description` | text | 详情正文 |
| `cover_images` | text | 多图 URL 逗号分隔或 JSON；列表取首图 |
| `latitude` / `longitude` | decimal(10,7) | **GCJ-02**，与微信地图、`wx.getLocation` 一致，用于算距 |
| `price_amount` | decimal(10,2) | 数值参考价（门票、人均、起价等） |
| `price_label` | varchar(64) | **优先展示**的价文案，如 `¥70/人起`、`免费预约参观` |
| `play_time` | varchar(50) | 游玩/停留时长提示（景点常用） |
| `rating_avg` | decimal(3,2) | 预留评分 |
| `is_hot` / `status` / `sort_weight` | | 运营排序与上下架 |
| `legacy_scenic_id` | bigint UK 可空 | 由 `scenic_spot.id` 迁移来的景点一一对应 |
| `updated_at` / `updated_by` | | 管理端审计 |

### 2.3 `poi_profile_hotel`（酒店民宿 1:1）

| 字段 | 说明 |
|------|------|
| `poi_id` PK/FK | 对应 `poi_spot.id` |
| `star_rating` | 挂牌星级 1–5；民宿可空 |
| `chain_brand` | 集团或品牌名 |
| `room_count` | 客房规模（可选） |
| `check_in_time` / `check_out_time` | 入离店时间提示 |
| `breakfast_included` | 是否部分房型含早（标签用） |
| `parking_available` | 是否有停车资源 |
| `phone` | 预订电话；**须合规展示**，未核实建议置空 |
| `booking_channels` | 建议预订渠道说明 |
| `data_source` / `remark` | 数据来源与政策摘要 |

### 2.4 `poi_profile_food`（餐饮 1:1）

| 字段 | 说明 |
|------|------|
| `cuisine_tags` | 菜系、品类，逗号分隔 |
| `per_capita_hint` | 人均区间文案 |
| `signature_dishes` | 招牌菜 |
| `business_hours` | 营业时间概述 |
| `takeout_supported` | 是否支持外卖/自提 |
| `data_source` | 菜单/人均信息来源 |

### 2.5 `poi_profile_library`（城市书房 / 公共图书馆 1:1）

| 字段 | 说明 |
|------|------|
| `library_level` | `PROVINCIAL` / `CITY` / `DISTRICT` / `COMMUNITY` |
| `access_mode` | 读者证、身份证、预约码等入馆规则摘要 |
| `open_hours_summary` | 开放时段概述 |
| `seats_public` | 阅览座席约数 |
| `closed_monday` | 是否周一闭馆等 |
| `wifi_available` | 公共 Wi-Fi |
| `data_source` | 馆方公告来源 |

### 2.6 `poi_profile_shop`（购物休闲 1:1）

| 字段 | 说明 |
|------|------|
| `mall_format` | `MALL` / `PROMENADE` 步行街 / `DEPARTMENT` 等 |
| `anchor_tenants` | 主力店、标杆品牌线索 |
| `business_hours` | 对外营业时间概述 |
| `parking_hint` | 停车与收费说明 |
| `recommended_visit` | 建议停留时长（列表可与 `poi_spot.play_time` 二选一） |
| `duty_free_flag` | 是否含免税/跨境体验等标签 |
| `data_source` | 信息来源 |

### 2.7 `poi_profile_museum`（文博场馆 1:1）

| 字段 | 说明 |
|------|------|
| `museum_level` | `NATIONAL` / `PROVINCIAL` / `CITY` / `TOPIC` |
| `collection_theme` | 常设展、馆藏特色 |
| `ticket_note` | 门票与预约政策摘要 |
| `reservation_required` | 是否建议或强制预约 |
| `audio_guide_available` | 语音导览 |
| `recommended_visit` | 建议参观时长 |
| `data_source` | 馆方来源 |

### 2.8 `poi_profile_park`（公园绿地 1:1）

| 字段 | 说明 |
|------|------|
| `park_kind` | `RIVERSIDE` / `URBAN` / `WETLAND` / `COMMUNITY` 等 |
| `area_hectare` | 占地约数（公顷，可空） |
| `highlight_facilities` | 绿道、儿童乐园、露营区等 |
| `night_lighting` | 夜间照明/灯光秀 |
| `recommended_visit` | 建议游览时长 |
| `data_source` | 园林或区政府公开信息 |

### 2.9 `poi_profile_show`（文艺演出场馆 1:1）

| 字段 | 说明 |
|------|------|
| `venue_kind` | `THEATER` / `ARENA` / `LIVEHOUSE` 等 |
| `typical_show_types` | 音乐剧、戏曲、演唱会等 |
| `seat_zone_hint` | 票档与分区提示 |
| `ticketing_channels` | 大麦、猫眼、自营等 |
| `recommended_visit` | 观演+交通预留建议 |
| `data_source` | 剧院公开信息 |

### 2.10 `favorite` / `comment` / `checkin` 与 POI

- **`favorite`**：`poi_id` 为收藏主维度且 **NOT NULL**；`scenic_id` 可空（景点收藏时同时写入二者便于旧接口）。唯一约束 **`uk_user_poi (user_id, poi_id)`**。  
- **`comment`** / **`checkin`**：`scenic_id` 可空；POI 场景写 **`poi_id`**（景点评论仍写 `scenic_id` 并尽量回填 `poi_id`）。

### 2.11 `scenic_spot` 补充（与景点列表对齐）

| 字段 | 说明 |
|------|------|
| `price_amount` | 门票等数值参考价 |
| `price_label` | 列表主展示；免票、园中园另计等用文案表达 |

同步策略：由 `scenic_spot` 生成的 `poi_spot`（`legacy_scenic_id` 非空）在 `data.sql` 中通过 `UPDATE … JOIN scenic_spot` 保持 `price_*` 一致。

## 3. 接口（用户侧）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/poi/list?categoryCode=HOTEL` | 按品类返回 `PoiCardVO` 列表（含扩展表 join 的摘要字段） |
| GET | `/api/poi/detail/{id}` | POI 详情 `PoiDetailVO`（含 `images`、`favoriteCount`、`introSectionTitle` 等） |
| POST | `/api/poi/favorite` | Body `{ "poiId": number }`，toggle 收藏 |
| POST | `/api/poi/checkin` | Body `{ "poiId": number }` |
| GET | `/api/comment/list?poiId=` | POI 评论列表（与 `scenicId` 二选一） |
| POST | `/api/comment/add` | Body 可传 `poiId` 或 `scenicId` |

景点热门列表仍走 `/api/scenic/hot`；景点收藏/打卡在服务端同步写入 **`poi_id`**，与 POI 详情统计一致。

## 4. 迁移执行顺序建议

1. 新库：直接执行 **`data.sql`**。  
2. 旧库（脚本在 `travel-service-backend/src/main/resources/db/`）：**`poi-phase1-incremental.sql`** → **`poi-phase2-category-seed.sql`** → **`poi-phase3-social-schema.sql`**。若历史库主表仍为 **`poi`**（旧脚本），在拉取含 `poi_spot` 的后端代码后**补执行一次** **`poi-phase4-rename-poi-to-poi-spot.sql`**（`RENAME TABLE poi TO poi_spot`；执行前备份，且不存在同名 `poi_spot`）。执行 phase3 前请确认 `favorite` 表无 `poi_id` 为空的行，否则 `ALTER … NOT NULL` 会失败。

## 5. 真实数据与合规说明

- 种子中的**店名、路名、馆名**取自真实存在的公共信息；**坐标**为地图坐标系下近似点，用于算距演示。  
- **房价、人均、电话**等易变字段：种子仅作 UI 联调，生产环境应接入**官方 API / 人工运营后台**，并在 `data_source` 标注采集时间与来源。  
- 距离：小程序端使用 **GCJ-02 球面距离公式**（`utils/geo.ts`），与 `wx.getLocation` 的 `type: 'gcj02'` 一致；非测绘级精度。
