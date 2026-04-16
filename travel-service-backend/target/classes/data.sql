
-- Create tables (run manually or via Flyway/Liquibase in prod)
-- 首次建库：从头执行本文件。若库中已是旧版表结构（无扩展字段），请再执行文末「结构升级」段落中的 ALTER。
CREATE DATABASE IF NOT EXISTS travel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_db;

CREATE TABLE IF NOT EXISTS `user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `openid` varchar(64) NOT NULL UNIQUE,
  `nickname` varchar(64) DEFAULT NULL,
  `avatar` varchar(2000) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1正常 0封禁（管理端使用）',
  `ban_reason` varchar(255) DEFAULT NULL,
  `ban_until` datetime DEFAULT NULL COMMENT '临时封禁到期，空且封禁表示永久',
  `view_count` int(11) NOT NULL DEFAULT 0 COMMENT '用户浏览量汇总（详情页 track-view 累加）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 景点表（用户端与管理端共用；status=1 为上架）
CREATE TABLE IF NOT EXISTS `scenic_spot` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `location` varchar(200) NOT NULL COMMENT '详细地址（具体到xx路xx号）',
  `short_address` varchar(50) DEFAULT NULL COMMENT '简短地址（写到区为止）',
  `play_time` varchar(50) DEFAULT NULL,
  `description` text COMMENT '详细介绍（约100字）',
  `short_intro` varchar(50) DEFAULT NULL COMMENT '简短介绍（约10字，文雅）',
  `cover_images` text,
  `latitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02，地图/算距',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02',
  `price_amount` decimal(10,2) DEFAULT NULL COMMENT '参考挂牌价/均价，列表可与 price_label 二选一展示；以景区当日公示为准',
  `price_label` varchar(64) DEFAULT NULL COMMENT '列表主展示文案，如 ¥70/人起、免费预约；优先于 price_amount',
  `is_hot` tinyint(1) DEFAULT 0,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1上架 0下架',
  `sort_weight` int(11) NOT NULL DEFAULT 0 COMMENT '列表排序，越大越靠前',
  `updated_at` datetime DEFAULT NULL,
  `updated_by` bigint(20) DEFAULT NULL COMMENT '最后操作的管理员 id',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_scenic_status_hot` (`status`,`is_hot`,`sort_weight`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `banner` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `image_url` varchar(2000) NOT NULL,
  `link_type` int(11) DEFAULT 1 COMMENT '1景点/POI legacy；扩展见文档',
  `link_id` bigint(20) DEFAULT NULL,
  `title` varchar(128) DEFAULT NULL COMMENT '轮播主标题（可选）',
  `subtitle` varchar(256) DEFAULT NULL COMMENT '副标题（可选）',
  `sort_order` int(11) NOT NULL DEFAULT 0 COMMENT '越大越靠前',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_banner_sort` (`sort_order`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `favorite` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) DEFAULT NULL COMMENT '景点收藏时填 scenic_spot.id；纯 POI 收藏可为空',
  `poi_id` bigint(20) NOT NULL COMMENT '统一收藏维度，与小程序 POI 详情一致；景点收藏时与 legacy 对应',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_poi` (`user_id`,`poi_id`),
  KEY `idx_favorite_scenic` (`user_id`,`scenic_id`),
  KEY `idx_favorite_poi` (`user_id`,`poi_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评论：status 1正常 2屏蔽 3软删（用户端仅展示 1）
CREATE TABLE IF NOT EXISTS `comment` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) DEFAULT NULL COMMENT '景点评论时填；POI 评论时为空',
  `poi_id` bigint(20) DEFAULT NULL COMMENT '酒店/美食等评论时填；与 scenic 二选一',
  `content` text NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1正常 2屏蔽 3软删',
  `hidden_reason` varchar(500) DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by_admin_id` bigint(20) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comment_scenic_status` (`scenic_id`,`status`),
  KEY `idx_comment_poi_status` (`poi_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `checkin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) DEFAULT NULL COMMENT '景点打卡时填；POI 打卡时为空',
  `poi_id` bigint(20) DEFAULT NULL COMMENT '非景点 POI 打卡时填',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_checkin_poi` (`poi_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 投诉反馈：0待处理 1已回复待用户确认满意 2已结束
CREATE TABLE IF NOT EXISTS `feedback` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待处理 1已回复待用户确认 2已结束',
  `handler_admin_id` bigint(20) DEFAULT NULL,
  `handle_remark` varchar(1000) DEFAULT NULL,
  `admin_reply` varchar(2000) DEFAULT NULL COMMENT '管理员对用户的公开回复',
  `admin_replied_at` datetime DEFAULT NULL,
  `user_satisfied` tinyint(1) NOT NULL DEFAULT 0 COMMENT '用户是否已确认满意',
  `user_satisfied_at` datetime DEFAULT NULL,
  `user_unsatisfied_at` datetime DEFAULT NULL COMMENT '用户点击不满意退回待处理',
  `user_unsatisfied_note` varchar(500) DEFAULT NULL COMMENT '用户不满意补充说明',
  `handled_at` datetime DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 投诉对话时间线（用户投诉、官方回复、不满意跟进…按 id 顺序展示）
CREATE TABLE IF NOT EXISTS `feedback_message` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `feedback_id` bigint(20) NOT NULL,
  `sender` varchar(16) NOT NULL COMMENT 'USER|ADMIN',
  `kind` varchar(32) NOT NULL COMMENT 'COMPLAINT|ADMIN_REPLY|USER_UNSATISFIED',
  `body` text NOT NULL,
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_feedback_message_fb` (`feedback_id`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 管理员账号（管理端登录，后续开发使用）
CREATE TABLE IF NOT EXISTS `admin_user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `username` varchar(64) NOT NULL UNIQUE,
  `password_hash` varchar(255) NOT NULL,
  `display_name` varchar(64) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1启用 0禁用',
  `last_login_at` datetime DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 默认管理员：用户名 admin，密码 admin123（与 application.yml 中 admin.bootstrap 一致；BCrypt 由工具生成）
-- INSERT IGNORE：若 username 已存在则跳过，便于重复执行脚本
INSERT IGNORE INTO admin_user (username, password_hash, display_name, status) VALUES
('admin', '$2b$10$QhlXxogEKf2NReRsfMmN/Oy5Ty0/wXVFR2WJzTxv7.9nqms4Bn1QK', '系统管理员', 1);

-- 操作审计
CREATE TABLE IF NOT EXISTS `admin_audit_log` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `admin_user_id` bigint(20) NOT NULL,
  `action` varchar(64) NOT NULL,
  `resource_type` varchar(32) DEFAULT NULL,
  `resource_id` bigint(20) DEFAULT NULL,
  `detail_json` text,
  `ip` varchar(45) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_admin_time` (`admin_user_id`,`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 官方回复（一条评论最多一条，管理端维护）
CREATE TABLE IF NOT EXISTS `comment_official_reply` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `comment_id` bigint(20) NOT NULL,
  `admin_user_id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_comment_official` (`comment_id`),
  CONSTRAINT `fk_cor_comment` FOREIGN KEY (`comment_id`) REFERENCES `comment` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------------------------------------------------------------------------
-- POI 与运营扩展（主表 poi_spot 与 scenic_spot 同为「实体_类型」命名；小程序地图等可逐步切到 poi_spot / 坐标）
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `poi_category` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `code` varchar(32) NOT NULL COMMENT 'SCENIC/FOOD/HOTEL/...',
  `name` varchar(64) NOT NULL,
  `icon_key` varchar(64) DEFAULT NULL,
  `icon_url` varchar(2000) DEFAULT NULL,
  `map_icon_url` varchar(2000) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1启用 0停用',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_poi_cat_code` (`code`),
  KEY `idx_pc_status_sort` (`status`,`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_spot` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `category_id` bigint(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `location` varchar(200) NOT NULL COMMENT '对外展示用详细地址（门牌/商圈楼层），可与地图拾取坐标互校',
  `short_address` varchar(50) DEFAULT NULL COMMENT '列表副标题区域：行政区/商圈简写，如武汉市武昌区',
  `short_intro` varchar(255) DEFAULT NULL COMMENT '一句话卖点，对应小程序卡片灰色文案',
  `description` text COMMENT '详情富文本或纯文本；可与运营 CMS 同步',
  `cover_images` text COMMENT '多图逗号分隔或 JSON；列表取首图',
  `latitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02',
  `price_amount` decimal(10,2) DEFAULT NULL COMMENT '数值型参考价（门票均价/酒店起价等），以 price_label 优先展示',
  `price_label` varchar(64) DEFAULT NULL COMMENT '列表价格区主文案：¥70/人起、¥499起/晚、免费等',
  `play_time` varchar(50) DEFAULT NULL,
  `rating_avg` decimal(3,2) DEFAULT NULL,
  `is_hot` tinyint(1) NOT NULL DEFAULT 0,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1上架 0下架',
  `sort_weight` int(11) NOT NULL DEFAULT 0,
  `legacy_scenic_id` bigint(20) DEFAULT NULL COMMENT '迁移前 scenic_spot.id',
  `updated_at` datetime DEFAULT NULL,
  `updated_by` bigint(20) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_poi_legacy_scenic` (`legacy_scenic_id`),
  KEY `idx_poi_cat_status` (`category_id`,`status`,`sort_weight`),
  KEY `idx_poi_status_hot` (`status`,`is_hot`,`sort_weight`),
  CONSTRAINT `fk_poi_spot_category` FOREIGN KEY (`category_id`) REFERENCES `poi_category` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 酒店民宿扩展：与 poi_spot 1:1，仅存住宿业特有字段；通用名称/地址/价格仍在 poi_spot
CREATE TABLE IF NOT EXISTS `poi_profile_hotel` (
  `poi_id` bigint(20) NOT NULL COMMENT '关联 poi_spot.id，主键即外键',
  `star_rating` tinyint(4) DEFAULT NULL COMMENT '挂牌星级 1-5；精品民宿可空',
  `chain_brand` varchar(64) DEFAULT NULL COMMENT '集团/品牌，如万豪、凯悦',
  `room_count` int(11) DEFAULT NULL COMMENT '客房数，运营统计用',
  `check_in_time` varchar(8) NOT NULL DEFAULT '14:00' COMMENT '常规入住时间',
  `check_out_time` varchar(8) NOT NULL DEFAULT '12:00' COMMENT '常规离店时间',
  `breakfast_included` tinyint(1) DEFAULT NULL COMMENT '1 表示部分房型含早，用于标签',
  `parking_available` tinyint(1) DEFAULT NULL COMMENT '1 有自营或合作停车位',
  `phone` varchar(32) DEFAULT NULL COMMENT '前台/预订电话，展示需遵守隐私与广告规范',
  `booking_channels` varchar(255) DEFAULT NULL COMMENT '建议预订渠道文案（官网/OTA 等）',
  `data_source` varchar(128) DEFAULT NULL COMMENT '字段内容采集来源与日期，便于审计',
  `remark` varchar(500) DEFAULT NULL COMMENT '政策摘要：宠物/加床等',
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pph_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 餐饮扩展
CREATE TABLE IF NOT EXISTS `poi_profile_food` (
  `poi_id` bigint(20) NOT NULL,
  `cuisine_tags` varchar(128) DEFAULT NULL COMMENT '菜系/品类，逗号分隔，如鄂菜,小吃',
  `per_capita_hint` varchar(64) DEFAULT NULL COMMENT '人均参考区间文案',
  `signature_dishes` varchar(255) DEFAULT NULL COMMENT '招牌菜/必点，逗号分隔',
  `business_hours` varchar(128) DEFAULT NULL COMMENT '营业时间概述',
  `takeout_supported` tinyint(1) DEFAULT NULL COMMENT '1 支持外卖/自提',
  `data_source` varchar(128) DEFAULT NULL COMMENT '菜单/人均来源说明',
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppf_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 城市书房/公共图书馆扩展
CREATE TABLE IF NOT EXISTS `poi_profile_library` (
  `poi_id` bigint(20) NOT NULL,
  `library_level` varchar(16) DEFAULT NULL COMMENT 'PROVINCIAL|CITY|DISTRICT|COMMUNITY',
  `access_mode` varchar(255) DEFAULT NULL COMMENT '入馆凭证：读者证、身份证、预约码等',
  `open_hours_summary` varchar(255) DEFAULT NULL COMMENT '开放时段概述',
  `seats_public` int(11) DEFAULT NULL COMMENT '阅览座席约数',
  `closed_monday` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1 周一上午闭馆等',
  `wifi_available` tinyint(1) DEFAULT NULL COMMENT '1 公共 Wi-Fi',
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppl_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 购物休闲：商圈/综合体运营字段（与 poi_spot 1:1）
CREATE TABLE IF NOT EXISTS `poi_profile_shop` (
  `poi_id` bigint(20) NOT NULL,
  `mall_format` varchar(32) DEFAULT NULL COMMENT 'MALL开放式街区|PROMENADE步行街|DEPARTMENT百货',
  `anchor_tenants` varchar(500) DEFAULT NULL COMMENT '主力店/标杆品牌线索，逗号分隔',
  `business_hours` varchar(128) DEFAULT NULL COMMENT '对外营业时间概述',
  `parking_hint` varchar(255) DEFAULT NULL COMMENT '停车政策：地下车位/周边停车场',
  `recommended_visit` varchar(64) DEFAULT NULL COMMENT '建议停留时长，如2-4小时',
  `duty_free_flag` tinyint(1) DEFAULT NULL COMMENT '1 含免税店或跨境体验店',
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pps_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 文博场馆：展陈与票务政策（与 poi_spot 1:1）
CREATE TABLE IF NOT EXISTS `poi_profile_museum` (
  `poi_id` bigint(20) NOT NULL,
  `museum_level` varchar(16) DEFAULT NULL COMMENT 'NATIONAL|PROVINCIAL|CITY|TOPIC 专题馆',
  `collection_theme` varchar(255) DEFAULT NULL COMMENT '常设展/馆藏特色简述',
  `ticket_note` varchar(500) DEFAULT NULL COMMENT '门票/预约政策摘要，以馆方为准',
  `reservation_required` tinyint(1) DEFAULT NULL COMMENT '1 建议或强制预约',
  `audio_guide_available` tinyint(1) DEFAULT NULL COMMENT '1 提供语音导览',
  `recommended_visit` varchar(64) DEFAULT NULL COMMENT '建议参观时长',
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppm_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 公园绿地：生态与设施（与 poi_spot 1:1）
CREATE TABLE IF NOT EXISTS `poi_profile_park` (
  `poi_id` bigint(20) NOT NULL,
  `park_kind` varchar(32) DEFAULT NULL COMMENT 'RIVERSIDE滨江|URBAN综合|WETLAND湿地|COMMUNITY社区园',
  `area_hectare` decimal(10,2) DEFAULT NULL COMMENT '占地面积约数（公顷），可为空',
  `highlight_facilities` varchar(500) DEFAULT NULL COMMENT '绿道、儿童游乐、露营区等',
  `night_lighting` tinyint(1) DEFAULT NULL COMMENT '1 夜间景观照明',
  `recommended_visit` varchar(64) DEFAULT NULL COMMENT '建议游览时长',
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pppk_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 文艺演出场馆：演出类型与票务（与 poi_spot 1:1）
CREATE TABLE IF NOT EXISTS `poi_profile_show` (
  `poi_id` bigint(20) NOT NULL,
  `venue_kind` varchar(32) DEFAULT NULL COMMENT 'THEATER剧院|ARENA大型场馆|LIVEHOUSE',
  `typical_show_types` varchar(255) DEFAULT NULL COMMENT '音乐剧、戏曲、演唱会等',
  `seat_zone_hint` varchar(128) DEFAULT NULL COMMENT '票档/分区提示',
  `ticketing_channels` varchar(255) DEFAULT NULL COMMENT '大麦/猫眼/自营等渠道说明',
  `recommended_visit` varchar(64) DEFAULT NULL COMMENT '单场观演+交通预留建议',
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppsh_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `activity` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `tag` varchar(32) DEFAULT NULL,
  `cover_image` varchar(2000) DEFAULT NULL,
  `venue_name` varchar(200) DEFAULT NULL,
  `venue_poi_id` bigint(20) DEFAULT NULL,
  `event_date` date DEFAULT NULL,
  `start_at` datetime DEFAULT NULL,
  `end_at` datetime DEFAULT NULL,
  `description` text,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1上架',
  `sort_weight` int(11) NOT NULL DEFAULT 0,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_status_date` (`status`,`event_date`,`start_at`),
  CONSTRAINT `fk_activity_venue_poi` FOREIGN KEY (`venue_poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `strategy` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `summary` varchar(500) DEFAULT NULL,
  `cover_image` varchar(2000) DEFAULT NULL,
  `author_name` varchar(64) DEFAULT NULL,
  `tag` varchar(32) DEFAULT NULL,
  `content` mediumtext,
  `like_count` int(11) NOT NULL DEFAULT 0,
  `status` tinyint(1) NOT NULL DEFAULT 0 COMMENT '1发布 0草稿',
  `published_at` datetime DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_strategy_pub` (`status`,`published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `home_hot_poi` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `poi_id` bigint(20) NOT NULL,
  `slot_tag` varchar(32) DEFAULT NULL,
  `slot_order` int(11) NOT NULL DEFAULT 0,
  `effective_from` datetime DEFAULT NULL,
  `effective_to` datetime DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_home_hot_poi` (`poi_id`),
  KEY `idx_home_hot_order` (`status`,`slot_order`),
  CONSTRAINT `fk_home_hot_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `map_config` (
  `singleton` tinyint(4) NOT NULL DEFAULT 1,
  `city_name` varchar(64) NOT NULL DEFAULT '武汉',
  `center_latitude` decimal(10,7) NOT NULL,
  `center_longitude` decimal(10,7) NOT NULL,
  `default_scale` int(11) NOT NULL DEFAULT 12,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`singleton`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `user_page_view` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `target_type` varchar(16) NOT NULL COMMENT 'POI|STRATEGY|ACTIVITY',
  `target_id` bigint(20) NOT NULL,
  `client_ts` bigint(20) DEFAULT NULL,
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_upv_user_time` (`user_id`,`create_time`),
  KEY `idx_upv_user_target` (`user_id`,`target_type`,`target_id`,`create_time`),
  CONSTRAINT `fk_upv_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data for Wuhan attractions（含 GCJ-02 坐标；价格/开放政策为编写时公开信息整理，以景区当日公示为准）
INSERT INTO scenic_spot (name, location, short_address, play_time, description, short_intro, cover_images, latitude, longitude, price_amount, price_label, is_hot) VALUES
('黄鹤楼', 
 '武汉市武昌区蛇山西山坡特1号', 
 '武汉市武昌区',
 '2-3小时', 
 '黄鹤楼始建于三国时期，距今已有1700多年历史，是江南三大名楼之一。楼高51.4米，共五层，飞檐翘角，金碧辉煌。登楼远眺，武汉三镇尽收眼底，长江大桥横卧江面，令人心旷神怡。历代文人墨客在此留下无数诗篇，崔颢的《黄鹤楼》更是千古绝唱。', 
 '天下江山第一楼',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_2.jpg',
 30.5470000, 114.3038000,
 70.00, '¥70/人起',
 1),

('东湖风景区', 
 '武汉市武昌区沿湖大道16号', 
 '武汉市武昌区',
 '3-4小时', 
 '东湖是中国最大的城中湖，水域面积达33平方公里，是杭州西湖的六倍。景区内樱花烂漫、荷花飘香，四季美景如画。听涛景区、磨山景区、落雁景区各具特色，是武汉市民休闲娱乐的首选之地，也是观赏日出日落的绝佳去处。', 
 '城中明珠春意浓',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg',
 30.5669000, 114.3717000,
 NULL, '绿道免票·园中园另计',
 1),

('武汉长江大桥', 
 '武汉市武昌区临江大道与汉阳大道交汇处', 
 '武汉市武昌区',
 '1小时', 
 '武汉长江大桥建于1957年，是万里长江第一桥，也是新中国第一座公铁两用大桥。全长1670米，上层公路桥宽22.5米，下层铁路桥可同时通行两列火车。桥头堡设计采用中国民族风格，巍峨壮观，是武汉的地标性建筑。', 
 '万里长江第一桥',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_2.jpg',
 30.5533000, 114.2889000,
 NULL, '桥面参观免费',
 1),

('户部巷', 
 '武汉市武昌区民主路与解放路交汇处', 
 '武汉市武昌区',
 '1-2小时', 
 '户部巷是武汉最著名的美食街，全长150米，汇聚了热干面、豆皮、面窝、糊汤粉等数十种汉味早点。清晨时分，巷内人头攒动，香气四溢，是体验武汉过早文化的最佳去处。百年老字号的技艺传承，让人品味地道的荆楚风味。', 
 '汉味早鲜香四溢',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_2.jpg',
 30.5447000, 114.3012000,
 NULL, '街区开放免费',
 1),

('古琴台', 
 '武汉市汉阳区琴台大道10号', 
 '武汉市汉阳区',
 '1小时', 
 '古琴台是为纪念俞伯牙与钟子期高山流水遇知音的故事而建，始建于北宋时期。台内亭台楼阁错落有致，假山水池相映成趣。相传伯牙在此鼓琴，子期能听出高山流水之意，二人结为知音。这里是中国古代音乐文化的重要象征。', 
 '高山流水遇知音',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_2.jpg',
 30.5531000, 114.2739000,
 15.00, '¥15/人起',
 0),

('光谷步行街', 
 '武汉市洪山区珞喻路726号', 
 '武汉市洪山区',
 '2-3小时',
 '光谷步行街是世界城集团斥资数十亿打造的世界级商业综合体，全长1350米，是当今中国最长的步行街。欧式建筑林立，教堂、喷泉、雕塑点缀其间，夜晚灯光璀璨如梦如幻。集购物、餐饮、娱乐于一体，被誉为武汉最繁华的夜生活地标。',
 '繁华璀璨夜光谷',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_2.jpg',
 30.5070000, 114.4076000,
 NULL, '街区开放免费',
 1),

('汉口江滩', 
 '武汉市江岸区沿江大道与三阳路交汇处', 
 '武汉市江岸区',
 '2-3小时',
 '汉口江滩全长7公里，是亚洲最大的江滩公园。漫步江边，可欣赏长江两岸的壮丽风光，远眺黄鹤楼和龟山电视塔。江滩绿树成荫，广场开阔，是武汉市民晨练、散步、观江景的好去处。每当夜幕降临，灯光秀璀璨夺目。',
 '江风拂面赏美景',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg',
 30.6003000, 114.3074000,
 NULL, '公园免费开放',
 1),

('湖北省博物馆', 
 '武汉市武昌区东湖路160号', 
 '武汉市武昌区',
 '3-4小时',
 '湖北省博物馆是国家一级博物馆，馆藏文物达24万余件，其中越王勾践剑、曾侯乙编钟、郧县人头骨化石等被列为镇馆之宝。编钟表演更是千古绝响，让游客领略先秦礼乐文化的博大精深。建筑外观庄重典雅，是了解荆楚文明的窗口。',
 '荆楚文明千年韵',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg',
 30.5656000, 114.3509000,
 NULL, '免费预约参观',
 1);

INSERT INTO banner (image_url, link_type, link_id, title, subtitle, sort_order) VALUES
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_1.jpg', 1, 1, '江城春色', '畅游武汉', 30),
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_2.jpg', 1, 2, '江湖相连', '一城山水', 20),
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_3.jpg', 1, 3, '文旅新体验', '发现精彩', 10);

INSERT IGNORE INTO `poi_category` (`id`, `code`, `name`, `sort_order`, `status`) VALUES
(1, 'SCENIC', '特色景点', 100, 1),
(2, 'HOTEL', '酒店民宿', 90, 1),
(3, 'LIBRARY', '城市书房', 80, 1),
(4, 'FOOD', '特色美食', 70, 1),
(5, 'SHOP', '购物休闲', 60, 1),
(6, 'MUSEUM', '文博场馆', 50, 1),
(7, 'PARK', '公园绿地', 40, 1),
(8, 'SHOW', '文艺演出', 30, 1);

INSERT INTO `poi_spot` (`category_id`, `name`, `location`, `short_address`, `short_intro`, `description`, `cover_images`, `latitude`, `longitude`, `price_amount`, `price_label`, `play_time`, `is_hot`, `status`, `sort_weight`, `legacy_scenic_id`, `create_time`)
SELECT (SELECT c.`id` FROM `poi_category` c WHERE c.`code` = 'SCENIC' LIMIT 1), s.`name`, s.`location`, s.`short_address`, s.`short_intro`, s.`description`, s.`cover_images`, s.`latitude`, s.`longitude`, s.`price_amount`, s.`price_label`, s.`play_time`, s.`is_hot`, s.`status`, s.`sort_weight`, s.`id`, COALESCE(s.`create_time`, NOW())
FROM `scenic_spot` s
WHERE NOT EXISTS (SELECT 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = s.`id`);

UPDATE `poi_spot` p INNER JOIN `scenic_spot` s ON s.`id` = p.`legacy_scenic_id`
SET p.`price_amount` = s.`price_amount`, p.`price_label` = s.`price_label`
WHERE p.`legacy_scenic_id` IS NOT NULL;

INSERT IGNORE INTO `map_config` (`singleton`, `city_name`, `center_latitude`, `center_longitude`, `default_scale`) VALUES
(1, '武汉', 30.5928000, 114.3055000, 11);

INSERT INTO `activity` (`title`, `tag`, `venue_name`, `event_date`, `status`, `sort_weight`) VALUES
('武汉春季赏花季', '热门', '东湖风景区', '2026-04-15', 1, 10),
('非遗文化市集', '文化', '汉口江滩', '2026-04-20', 1, 9),
('亲子研学体验日', '亲子', '湖北省博物馆', '2026-04-25', 1, 8);

INSERT INTO `strategy` (`title`, `summary`, `author_name`, `tag`, `like_count`, `status`, `published_at`) VALUES
('武汉经典一日游路线', '黄鹤楼—省博—江滩，适合首次来汉游客', '武汉文旅', '经典必玩', 328, 1, NOW()),
('东湖骑行与赏花攻略', '春季东湖绿道与樱园', '本地向导', '休闲', 256, 1, NOW());

INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '必游', 100, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 1 LIMIT 1;
INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '娱乐', 90, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 2 LIMIT 1;
INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '文艺', 80, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 8 LIMIT 1;

UPDATE `favorite` f INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = f.`scenic_id` SET f.`poi_id` = p.`id` WHERE f.`poi_id` IS NULL;
UPDATE `comment` c INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = c.`scenic_id` SET c.`poi_id` = p.`id` WHERE c.`poi_id` IS NULL;
UPDATE `checkin` k INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = k.`scenic_id` SET k.`poi_id` = p.`id` WHERE k.`poi_id` IS NULL;

-- ---------------------------------------------------------------------------
-- 多品类 POI 演示种子：门店/馆舍名称与地址为真实存在场所；价格为人均或起价参考，**以各主体当日公示/OTA 为准**；坐标 GCJ-02 为地图拾取近似值。
-- ---------------------------------------------------------------------------

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='HOTEL'), '武汉马哥孛罗酒店', '武汉市江岸区沿江大道159号', '武汉市江岸区', '长江畔国际连锁', '临江近江汉路步行街，商务与观光兼顾。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg', 30.5797000, 114.2975000, NULL, '¥600起/晚', NULL, 1, 1, 95, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉马哥孛罗酒店');
INSERT INTO `poi_profile_hotel` (`poi_id`,`star_rating`,`chain_brand`,`room_count`,`breakfast_included`,`parking_available`,`phone`,`booking_channels`,`data_source`)
SELECT p.id, 5, '马哥孛罗', 356, 0, 1, '027-82718888', '建议酒店官网或主流 OTA 比价预订', '酒店对外公开信息（电话/地址），房价为种子参考价'
FROM poi_spot p WHERE p.name='武汉马哥孛罗酒店' AND NOT EXISTS (SELECT 1 FROM poi_profile_hotel h WHERE h.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='HOTEL'), '武汉富力威斯汀酒店', '武汉市武昌区临江大道96号', '武汉市武昌区', '临江高端商务', '近楚河汉街与东湖风景区，会议与度假客群常见选择。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg', 30.5634000, 114.3086000, NULL, '¥700起/晚', NULL, 1, 1, 92, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉富力威斯汀酒店');
INSERT INTO `poi_profile_hotel` (`poi_id`,`star_rating`,`chain_brand`,`room_count`,`breakfast_included`,`parking_available`,`phone`,`booking_channels`,`data_source`)
SELECT p.id, 5, '万豪国际·威斯汀', NULL, NULL, 1, NULL, '建议万豪旅享家 APP / OTA', '万豪集团品牌页（电话以官网为准）'
FROM poi_spot p WHERE p.name='武汉富力威斯汀酒店' AND NOT EXISTS (SELECT 1 FROM poi_profile_hotel h WHERE h.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='HOTEL'), '武汉光谷凯悦酒店', '武汉市洪山区珞喻路1077号', '武汉市洪山区', '光谷商圈地标酒店', '地铁光谷大道站附近，适合高校与科创园区访客。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg', 30.5082000, 114.4078000, NULL, '¥550起/晚', NULL, 1, 1, 88, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉光谷凯悦酒店');
INSERT INTO `poi_profile_hotel` (`poi_id`,`star_rating`,`chain_brand`,`room_count`,`breakfast_included`,`parking_available`,`phone`,`booking_channels`,`data_source`)
SELECT p.id, 5, '凯悦', NULL, NULL, 1, NULL, '凯悦官网 / OTA', '凯悦集团公开地址（电话以官网为准）'
FROM poi_spot p WHERE p.name='武汉光谷凯悦酒店' AND NOT EXISTS (SELECT 1 FROM poi_profile_hotel h WHERE h.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='HOTEL'), '武汉晴川假日酒店', '武汉市汉阳区洗马长街88号', '武汉市汉阳区', '龟山电视塔对岸江景', '晴川阁旁，可观长江与黄鹤楼天际线。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg', 30.5542000, 114.2776000, NULL, '¥480起/晚', NULL, 0, 1, 70, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉晴川假日酒店');
INSERT INTO `poi_profile_hotel` (`poi_id`,`star_rating`,`chain_brand`,`room_count`,`breakfast_included`,`parking_available`,`phone`,`booking_channels`,`data_source`)
SELECT p.id, 4, '洲际酒店集团·假日', NULL, NULL, 1, NULL, 'IHG 官方渠道 / OTA', '洲际集团品牌酒店（电话以官网为准）'
FROM poi_spot p WHERE p.name='武汉晴川假日酒店' AND NOT EXISTS (SELECT 1 FROM poi_profile_hotel h WHERE h.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='FOOD'), '蔡林记（户部巷店）', '武汉市武昌区户部巷风情街（多家门店之一）', '武汉市武昌区', '热干面老字号', '武汉热干面代表性连锁，户部巷店游客集中，建议错峰就餐。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg', 30.5448000, 114.3010000, NULL, '¥20起/人', NULL, 1, 1, 96, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='蔡林记（户部巷店）');
INSERT INTO `poi_profile_food` (`poi_id`,`cuisine_tags`,`per_capita_hint`,`signature_dishes`,`business_hours`,`takeout_supported`,`data_source`)
SELECT p.id, '小吃,鄂菜', '¥15-40', '热干面,豆皮,糊米酒', '一般 07:00-21:00 左右（各店不同）', 1, '品牌公开菜单与大众点评区间（演示）'
FROM poi_spot p WHERE p.name='蔡林记（户部巷店）' AND NOT EXISTS (SELECT 1 FROM poi_profile_food f WHERE f.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='FOOD'), '严老幺烧卖（前进四路店）', '武汉市江汉区前进四路240号', '武汉市江汉区', '重油烧卖三鲜豆皮', '武汉老字号早餐排队名店，豆皮与烧卖为招牌。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_2.jpg', 30.5810000, 114.2912000, NULL, '¥25起/人', NULL, 1, 1, 94, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='严老幺烧卖（前进四路店）');
INSERT INTO `poi_profile_food` (`poi_id`,`cuisine_tags`,`per_capita_hint`,`signature_dishes`,`business_hours`,`takeout_supported`,`data_source`)
SELECT p.id, '小吃', '¥20-50', '重油烧卖,三鲜豆皮', '清晨至中午为主', 0, '门店地址为民政登记/地图 POI（演示）'
FROM poi_spot p WHERE p.name='严老幺烧卖（前进四路店）' AND NOT EXISTS (SELECT 1 FROM poi_profile_food f WHERE f.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='FOOD'), '四季美汤包（吉庆街店）', '武汉市江岸区吉庆民俗街', '武汉市江岸区', '汉味汤包', '四季美为武汉汤包老字号，吉庆街店位于民俗餐饮聚集区。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg', 30.5825000, 114.2888000, NULL, '¥40起/人', NULL, 0, 1, 78, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='四季美汤包（吉庆街店）');
INSERT INTO `poi_profile_food` (`poi_id`,`cuisine_tags`,`per_capita_hint`,`signature_dishes`,`business_hours`,`takeout_supported`,`data_source`)
SELECT p.id, '鄂菜,小吃', '¥35-80', '番茄汤包,鲜肉汤包', '10:00-21:00 左右', 1, '老字号公开资料（演示）'
FROM poi_spot p WHERE p.name='四季美汤包（吉庆街店）' AND NOT EXISTS (SELECT 1 FROM poi_profile_food f WHERE f.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='FOOD'), '亢龙太子酒轩（东湖路店）', '武汉市武昌区东湖路142号', '武汉市武昌区', '湖北菜宴请', '湖北融合菜与河鲜，省博与东湖游览后聚餐常见选择。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg', 30.5665000, 114.3450000, NULL, '¥120起/人', NULL, 1, 1, 85, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='亢龙太子酒轩（东湖路店）');
INSERT INTO `poi_profile_food` (`poi_id`,`cuisine_tags`,`per_capita_hint`,`signature_dishes`,`business_hours`,`takeout_supported`,`data_source`)
SELECT p.id, '鄂菜', '¥100-220', '武昌鱼,藕汤', '11:00-14:00 17:00-21:00', 0, '公开门店地址与点评人均区间（演示）'
FROM poi_spot p WHERE p.name='亢龙太子酒轩（东湖路店）' AND NOT EXISTS (SELECT 1 FROM poi_profile_food f WHERE f.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='LIBRARY'), '湖北省图书馆', '武汉市武昌区公正路25号', '武汉市武昌区', '省级总馆·自助借还', '湖北省最大公共图书馆，数字资源与自习座位丰富，需预约或读者证规则以馆方公告为准。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg', 30.5368000, 114.3420000, NULL, '免费开放', NULL, 1, 1, 99, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='湖北省图书馆');
INSERT INTO `poi_profile_library` (`poi_id`,`library_level`,`access_mode`,`open_hours_summary`,`seats_public`,`closed_monday`,`wifi_available`,`data_source`)
SELECT p.id, 'PROVINCIAL', '读者证或身份证办证借阅；自习座位需预约以馆方为准', '周二至周日 9:00-21:00 为主（详见官网）', 2000, 0, 1, '湖北省图书馆官网开放时间说明（演示摘要）'
FROM poi_spot p WHERE p.name='湖北省图书馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_library l WHERE l.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='LIBRARY'), '武汉市图书馆', '武汉市江汉区建设大道861号', '武汉市江汉区', '市中心书城型馆舍', '武汉市级总馆，期刊与少儿服务较全。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg', 30.6008000, 114.2715000, NULL, '免费开放', NULL, 1, 1, 90, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉市图书馆');
INSERT INTO `poi_profile_library` (`poi_id`,`library_level`,`access_mode`,`open_hours_summary`,`seats_public`,`closed_monday`,`wifi_available`,`data_source`)
SELECT p.id, 'CITY', '读者证借阅；部分区域免证阅览', '分层分区开放，详见馆方公告', 1500, 0, 1, '武汉图书馆官网（演示摘要）'
FROM poi_spot p WHERE p.name='武汉市图书馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_library l WHERE l.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='LIBRARY'), '汤湖图书馆', '武汉经济技术开发区兴华路1号汤湖公园内', '武汉市经开区', '公园里的图书馆', '全国首批「公园里的图书馆」之一，环境安静适合自习。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg', 30.4545000, 114.1685000, NULL, '免费开放', NULL, 0, 1, 72, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='汤湖图书馆');
INSERT INTO `poi_profile_library` (`poi_id`,`library_level`,`access_mode`,`open_hours_summary`,`seats_public`,`closed_monday`,`wifi_available`,`data_source`)
SELECT p.id, 'DISTRICT', '读者证或现场登记规则以馆方为准', '周二至周日 9:00-17:30 等（详见公告）', 800, 0, 1, '武汉经开区公共文化设施公开信息（演示）'
FROM poi_spot p WHERE p.name='汤湖图书馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_library l WHERE l.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='LIBRARY'), '青山区图书馆', '武汉市青山区和平大道1278号', '武汉市青山区', '社区阅读友好', '青山区政府办公园旁，亲子与自习服务较完善。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', 30.6405000, 114.3850000, NULL, '免费开放', NULL, 0, 1, 65, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='青山区图书馆');
INSERT INTO `poi_profile_library` (`poi_id`,`library_level`,`access_mode`,`open_hours_summary`,`seats_public`,`closed_monday`,`wifi_available`,`data_source`)
SELECT p.id, 'DISTRICT', '读者证', '工作日与周末分区开放，详见馆方', 600, 0, 1, '青山区政府公开目录（演示）'
FROM poi_spot p WHERE p.name='青山区图书馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_library l WHERE l.poi_id=p.id);

-- 酒店/美食/书房：丰富详情文案与双图轮播（演示数据）
UPDATE `poi_spot` SET `play_time`='建议入住 1 晚起', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg', `description`='武汉马哥孛罗酒店坐落于汉口沿江大道，与长江江滩、江汉路步行街步行可达，是商旅与观光兼顾的高端酒店。酒店客房可俯瞰江景与城市天际线，配套全日餐厅、健身中心及会议设施。周边地铁与公交便捷，适合会议团队、家庭出游及首次到访武汉的游客。房价随季节与渠道浮动，预订前请比对官网与各大 OTA。' WHERE `name`='武汉马哥孛罗酒店';
UPDATE `poi_spot` SET `play_time`='建议入住 1 晚起', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg', `description`='武汉富力威斯汀酒店位于武昌临江大道，近楚河汉街与东湖风景区，万豪旗下威斯汀品牌以「活力」体验著称。酒店拥有江景房、室内泳池及大型宴会厅，适合会展、婚宴与度假客群。步行可达地铁站点，餐饮与购物选择丰富。入住政策、加床与儿童政策请以预订确认函为准。' WHERE `name`='武汉富力威斯汀酒店';
UPDATE `poi_spot` SET `play_time`='建议入住 1 晚起', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_2.jpg', `description`='武汉光谷凯悦酒店地处光谷核心商圈，毗邻地铁与多条公交线路，方便前往华中科技大学、光谷软件园及会展中心。酒店设计现代，餐饮融合本地与国际风味，适合科创访客、高校活动与周末城市度假。高峰时段周边车流较大，建议提前规划出行。' WHERE `name`='武汉光谷凯悦酒店';
UPDATE `poi_spot` SET `play_time`='建议入住 1 晚起', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_2.jpg', `description`='武汉晴川假日酒店位于汉阳晴川阁旁，临江而立，可远眺黄鹤楼与长江大桥。酒店为洲际旗下假日品牌，性价比高，适合家庭出游与周末江景度假。周边有龟山、琴台文化区，可串联一日文化路线。客房景观因楼层与朝向而异，预订时可备注偏好。' WHERE `name`='武汉晴川假日酒店';
UPDATE `poi_spot` SET `play_time`='建议用餐 40-90 分钟', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_2.jpg', `description`='蔡林记是武汉热干面代表性连锁品牌，户部巷门店游客集中，可体验芝麻酱香气与碱水面筋道口感。除热干面外，豆皮、糊米酒等汉味小吃亦常见。节假日排队较长，建议错峰或选择其他分店。价格以门店菜单为准，部分套餐随季节调整。' WHERE `name`='蔡林记（户部巷店）';
UPDATE `poi_spot` SET `play_time`='建议早餐时段到店', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg', `description`='严老幺以重油烧卖与三鲜豆皮闻名，前进四路店是武汉「过早」打卡热点之一。烧卖胡椒味浓、豆皮外脆内糯，适合喜欢重口味的食客。清晨排队为常态，建议多人分工排队与找座。出品速度与人流相关，请耐心等候。' WHERE `name`='严老幺烧卖（前进四路店）';
UPDATE `poi_spot` SET `play_time`='建议用餐 1 小时', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg', `description`='四季美汤包为武汉老字号，吉庆街店位于民俗餐饮聚集区，番茄汤包、鲜肉汤包为常见选择。环境较景区店更偏本地生活氛围，适合家庭小聚。汤包现蒸需等待，可先点凉菜搭配。人均随点单波动，以店内标价为准。' WHERE `name`='四季美汤包（吉庆街店）';
UPDATE `poi_spot` SET `play_time`='建议宴请 1.5-2 小时', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg', `description`='亢龙太子酒轩为湖北菜代表品牌之一，东湖路店靠近省博与东湖听涛片区，适合游览后聚餐。武昌鱼、藕汤、沔阳三蒸等菜品常见于宴请菜单。包间紧张时段建议预订。餐厅服务与菜品以当日出品为准。' WHERE `name`='亢龙太子酒轩（东湖路店）';
UPDATE `poi_spot` SET `play_time`='建议阅览 2-4 小时', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg', `description`='湖北省图书馆是省级公共图书馆，馆藏与数字资源丰富，自习座位与研讨空间需关注馆方预约规则。建筑分区明确，适合备考、科研与亲子阅读。周末与考试季人流较大，建议提前预约座位并遵守静音与摄影规定。开放时间以官网公告为准。' WHERE `name`='湖北省图书馆';
UPDATE `poi_spot` SET `play_time`='建议阅览 2-3 小时', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', `description`='武汉市图书馆位于建设大道，服务覆盖期刊阅览、少儿活动与数字资源借阅。馆内常设讲座与展览，适合市民终身学习。读者证办理与借阅规则请查阅官网。节假日开放窗口可能调整，出行前请复核公告。' WHERE `name`='武汉市图书馆';
UPDATE `poi_spot` SET `play_time`='建议半日', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', `description`='汤湖图书馆坐落于武汉经开区汤湖公园内，环境安静，被誉为「公园里的图书馆」。建筑与湖景结合，适合自习与亲子阅读。开馆时间与读者证政策以经开区公共文化服务公告为准，周边停车与公交请提前规划。' WHERE `name`='汤湖图书馆';
UPDATE `poi_spot` SET `play_time`='建议阅览 1-2 小时', `cover_images`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg', `description`='青山区图书馆服务周边社区，少儿与自习区域配置较全。到馆请遵守秩序与防疫、消防等现场提示。活动报名与开放时间请关注青山区公共文化服务渠道。' WHERE `name`='青山区图书馆';

-- 购物休闲 / 文博 / 公园 / 演出（演示种子，地址与主体为公开信息；票价以现场为准）
INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='SHOP'), '武汉天地', '武汉市江岸区中山大道1616号武汉天地片区', '武汉市江岸区', '滨江开放式商业街区', '武汉天地由老厂房改造与现代建筑组成，聚集餐饮、零售与生活方式品牌，临江一侧可散步至汉口江滩。适合朋友聚会、夜生活与城市漫步。节假日人流大，部分店铺排队较长。消费与停车信息以现场公示为准。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg', 30.6045000, 114.3020000, NULL, '消费因人而异', '建议停留 2-4 小时', 1, 1, 91, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉天地');
INSERT INTO `poi_profile_shop` (`poi_id`,`mall_format`,`anchor_tenants`,`business_hours`,`parking_hint`,`recommended_visit`,`duty_free_flag`,`data_source`)
SELECT p.id, 'PROMENADE', '餐饮集群,生活方式零售', '多数店铺 10:00-22:00 左右', '周边写字楼与商场地下车位，以现场收费为准', '2-4 小时', 0, '武汉天地公开导览与地图 POI（演示）'
FROM poi_spot p WHERE p.name='武汉天地' AND NOT EXISTS (SELECT 1 FROM poi_profile_shop s WHERE s.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='SHOP'), '楚河汉街', '武汉市武昌区中北路与公正路交汇处楚河汉街', '武汉市武昌区', '滨湖商业步行街', '楚河汉街沿沙湖支流布局，欧式立面与现代灯光结合，集购物、餐饮、文创与娱乐于一体，夜经济活跃。可与省博、东湖游览串联。大型节假日客流管控常见，请关注现场引导。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg', 30.5520000, 114.3360000, NULL, '消费因人而异', '建议停留 2-3 小时', 1, 1, 89, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='楚河汉街');
INSERT INTO `poi_profile_shop` (`poi_id`,`mall_format`,`anchor_tenants`,`business_hours`,`parking_hint`,`recommended_visit`,`duty_free_flag`,`data_source`)
SELECT p.id, 'PROMENADE', '快时尚,院线,主题餐饮', '10:00-22:00 为主', '汉街地下及周边停车场', '2-3 小时', 0, '万达商管公开信息摘要（演示）'
FROM poi_spot p WHERE p.name='楚河汉街' AND NOT EXISTS (SELECT 1 FROM poi_profile_shop s WHERE s.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='SHOP'), '江汉路步行街', '武汉市江汉区江汉路（江汉关至循礼门段）', '武汉市江汉区', '百年商业步行街', '江汉路保留近代银行建筑群，与地铁2/6号线衔接，沿街百货、小吃与文创店铺密集，是武汉最具人气的步行街之一。建议步行与地铁结合，注意财物安全与高峰客流。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg', 30.5820000, 114.2915000, NULL, '街区免费', '建议停留 1-3 小时', 1, 1, 87, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='江汉路步行街');
INSERT INTO `poi_profile_shop` (`poi_id`,`mall_format`,`anchor_tenants`,`business_hours`,`parking_hint`,`recommended_visit`,`duty_free_flag`,`data_source`)
SELECT p.id, 'PROMENADE', '老字号小吃,百货', '全天开放街区，店铺分时', '周边商场停车', '1-3 小时', 0, '武汉市文化和旅游局公开资料（演示）'
FROM poi_spot p WHERE p.name='江汉路步行街' AND NOT EXISTS (SELECT 1 FROM poi_profile_shop s WHERE s.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='MUSEUM'), '武汉博物馆', '武汉市江汉区青年路373号', '武汉市江汉区', '市级综合博物馆', '武汉博物馆常设展览涵盖武汉城市史与古代文物，建筑与园林环境舒适，适合半日深度参观。免费开放政策与预约规则以馆方公告为准，馆内请文明观展勿使用闪光灯。可与汉口商圈行程结合。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg', 30.5980000, 114.2640000, NULL, '免费预约参观', '建议游玩 2-3 小时', 1, 1, 93, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉博物馆');
INSERT INTO `poi_profile_museum` (`poi_id`,`museum_level`,`collection_theme`,`ticket_note`,`reservation_required`,`audio_guide_available`,`recommended_visit`,`data_source`)
SELECT p.id, 'CITY', '武汉通史与考古精品', '免费预约，额满即止', 1, 1, '2-3 小时', '武汉博物馆官网（演示摘要）'
FROM poi_spot p WHERE p.name='武汉博物馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_museum m WHERE m.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='MUSEUM'), '辛亥革命博物馆', '武汉市武昌区彭刘杨路258号', '武汉市武昌区', '近代史专题馆', '辛亥革命博物馆展示武昌起义与共和建立历程，展陈以史料与场景复原为主，适合研学与历史爱好者。与黄鹤楼、首义广场可步行串联。开放时间与讲解服务以馆方为准。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_2.jpg', 30.5415000, 114.3055000, NULL, '以馆方公示为准', '建议游玩 1.5-2.5 小时', 1, 1, 86, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='辛亥革命博物馆');
INSERT INTO `poi_profile_museum` (`poi_id`,`museum_level`,`collection_theme`,`ticket_note`,`reservation_required`,`audio_guide_available`,`recommended_visit`,`data_source`)
SELECT p.id, 'CITY', '辛亥革命与首义文化', '常设展多免费开放，特展另计', 1, 1, '1.5-2.5 小时', '馆方开放信息（演示）'
FROM poi_spot p WHERE p.name='辛亥革命博物馆' AND NOT EXISTS (SELECT 1 FROM poi_profile_museum m WHERE m.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='PARK'), '武汉解放公园', '武汉市江岸区解放大道1861号', '武汉市江岸区', '城市综合性公园', '解放公园绿树成荫，有湖塘、步道与儿童活动区，适合晨练、亲子与周末野餐。园内常有社区文化活动。门票政策以园方为准，部分花展期间可能收费。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg', 30.6100000, 114.2980000, NULL, '园区开放免费', '建议游玩 1-2 小时', 1, 1, 84, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉解放公园');
INSERT INTO `poi_profile_park` (`poi_id`,`park_kind`,`area_hectare`,`highlight_facilities`,`night_lighting`,`recommended_visit`,`data_source`)
SELECT p.id, 'URBAN', 46.00, '环湖步道,大草坪,儿童乐园', 1, '1-2 小时', '武汉市园林和林业局公开资料（演示）'
FROM poi_spot p WHERE p.name='武汉解放公园' AND NOT EXISTS (SELECT 1 FROM poi_profile_park k WHERE k.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='PARK'), '沙湖公园', '武汉市武昌区沙湖大道与公正路交汇处沙湖公园', '武汉市武昌区', '环湖城市公园', '沙湖公园水域开阔，绿道适合骑行与慢跑，春季花卉与荷花季景观较好。与楚河汉街、省图形成「文化+生态」动线。请注意水域安全与文明游园。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', 30.5580000, 114.3420000, NULL, '园区开放免费', '建议游玩 1-2 小时', 0, 1, 75, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='沙湖公园');
INSERT INTO `poi_profile_park` (`poi_id`,`park_kind`,`area_hectare`,`highlight_facilities`,`night_lighting`,`recommended_visit`,`data_source`)
SELECT p.id, 'RIVERSIDE', NULL, '绿道,观鸟,亲水平台', 1, '1-2 小时', '武昌区公园管理中心公开信息（演示）'
FROM poi_spot p WHERE p.name='沙湖公园' AND NOT EXISTS (SELECT 1 FROM poi_profile_park k WHERE k.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='SHOW'), '武汉琴台大剧院', '武汉市汉阳区琴台大道160号', '武汉市汉阳区', '月湖畔地标剧院', '琴台大剧院依月湖而建，是武汉大型演出与音乐会的重要场馆，建筑造型现代。演出排期、票档与退改签规则以票务平台及剧院公告为准。观演请预留安检与交通时间，周边可与古琴台、汉阳造艺术区联动游览。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg', 30.5538000, 114.2755000, NULL, '票价以场次为准', '建议停留 3-4 小时（含交通）', 1, 1, 92, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='武汉琴台大剧院');
INSERT INTO `poi_profile_show` (`poi_id`,`venue_kind`,`typical_show_types`,`seat_zone_hint`,`ticketing_channels`,`recommended_visit`,`data_source`)
SELECT p.id, 'THEATER', '交响乐,舞剧,话剧', '池座/楼座分区以票面为准', '剧院自营、大麦、猫眼等', '3-4 小时', '琴台大剧院票务说明摘要（演示）'
FROM poi_spot p WHERE p.name='武汉琴台大剧院' AND NOT EXISTS (SELECT 1 FROM poi_profile_show s WHERE s.poi_id=p.id);

INSERT INTO `poi_spot` (`category_id`,`name`,`location`,`short_address`,`short_intro`,`description`,`cover_images`,`latitude`,`longitude`,`price_amount`,`price_label`,`play_time`,`is_hot`,`status`,`sort_weight`,`legacy_scenic_id`,`create_time`)
SELECT (SELECT id FROM poi_category WHERE code='SHOW'), '湖北剧院', '武汉市武昌区阅马场西场口1号', '武汉市武昌区', '省属综合性剧场', '湖北剧院承担戏曲、歌舞与会议演出等功能，地处阅马场历史文化片区，交通便利。排期与票价以官方发布为准。观演礼仪请遵守现场提示，周边可与黄鹤楼、辛亥革命博物馆规划联游。', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_2.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg', 30.5440000, 114.3025000, NULL, '票价以场次为准', '建议停留 2-3 小时', 0, 1, 70, NULL, NOW()
FROM (SELECT 1 a) t WHERE NOT EXISTS (SELECT 1 FROM poi_spot WHERE name='湖北剧院');
INSERT INTO `poi_profile_show` (`poi_id`,`venue_kind`,`typical_show_types`,`seat_zone_hint`,`ticketing_channels`,`recommended_visit`,`data_source`)
SELECT p.id, 'THEATER', '湖北地方戏曲,综艺晚会', '池座/楼座', '自营窗口与主流票务平台', '2-3 小时', '湖北剧院公开介绍（演示）'
FROM poi_spot p WHERE p.name='湖北剧院' AND NOT EXISTS (SELECT 1 FROM poi_profile_show s WHERE s.poi_id=p.id);

-- ---------------------------------------------------------------------------
-- 结构升级（在「已有旧表、CREATE IF NOT EXISTS 不会改表」时执行；重复执行报错可忽略已存在列）
-- 推荐：对运行中的库执行 db/poi-phase1-incremental.sql（可重复执行、含列检测与 POI 回填）。
-- ---------------------------------------------------------------------------
-- ALTER TABLE `user`
--   ADD COLUMN `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1正常 0封禁' AFTER `avatar`,
--   ADD COLUMN `ban_reason` varchar(255) DEFAULT NULL AFTER `status`,
--   ADD COLUMN `ban_until` datetime DEFAULT NULL AFTER `ban_reason`;
--
-- ALTER TABLE `scenic_spot`
--   ADD COLUMN `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1上架 0下架' AFTER `is_hot`,
--   ADD COLUMN `sort_weight` int(11) NOT NULL DEFAULT 0 AFTER `status`,
--   ADD COLUMN `updated_at` datetime DEFAULT NULL AFTER `sort_weight`,
--   ADD COLUMN `updated_by` bigint(20) DEFAULT NULL AFTER `updated_at`,
--   ADD KEY `idx_scenic_status_hot` (`status`,`is_hot`,`sort_weight`);
--
-- ALTER TABLE `comment`
--   ADD COLUMN `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1正常 2屏蔽 3软删' AFTER `content`,
--   ADD COLUMN `hidden_reason` varchar(500) DEFAULT NULL AFTER `status`,
--   ADD COLUMN `deleted_at` datetime DEFAULT NULL AFTER `hidden_reason`,
--   ADD COLUMN `deleted_by_admin_id` bigint(20) DEFAULT NULL AFTER `deleted_at`,
--   ADD KEY `idx_comment_scenic_status` (`scenic_id`,`status`);
--
-- ALTER TABLE `feedback`
--   ADD COLUMN `status` tinyint(1) NOT NULL DEFAULT 0 COMMENT '0待处理 1处理中 2已关闭' AFTER `content`,
--   ADD COLUMN `handler_admin_id` bigint(20) DEFAULT NULL AFTER `status`,
--   ADD COLUMN `handle_remark` varchar(1000) DEFAULT NULL AFTER `handler_admin_id`,
--   ADD COLUMN `handled_at` datetime DEFAULT NULL AFTER `handle_remark`;
