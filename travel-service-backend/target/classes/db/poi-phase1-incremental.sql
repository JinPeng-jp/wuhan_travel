-- =============================================================================
-- POI Phase1 增量迁移（MySQL 5.7+ / 8.0）
-- 适用：库已由旧版脚本建表，CREATE IF NOT EXISTS 不会自动加列/建新表。
-- 可重复执行：列与索引通过 information_schema 判断后动态 ALTER。
-- 全新建库：优先执行 resources/data.sql 全文；勿再跑本文件里的示例活动/攻略插入以免重复。
-- =============================================================================

USE travel_db;

-- ---------------------------------------------------------------------------
-- 动态加列（仅当列不存在）
-- ---------------------------------------------------------------------------
SET @db := DATABASE();

SET @t='user'; SET @c='view_count';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `user` ADD COLUMN `view_count` int(11) NOT NULL DEFAULT 0 COMMENT ''用户浏览量汇总'' AFTER `avatar`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='scenic_spot'; SET @c='latitude';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `scenic_spot` ADD COLUMN `latitude` decimal(10,7) DEFAULT NULL COMMENT ''GCJ-02'' AFTER `cover_images`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='scenic_spot'; SET @c='longitude';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `scenic_spot` ADD COLUMN `longitude` decimal(10,7) DEFAULT NULL COMMENT ''GCJ-02'' AFTER `latitude`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='scenic_spot'; SET @c='price_amount';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `scenic_spot` ADD COLUMN `price_amount` decimal(10,2) DEFAULT NULL COMMENT ''参考价'' AFTER `longitude`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='scenic_spot'; SET @c='price_label';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `scenic_spot` ADD COLUMN `price_label` varchar(64) DEFAULT NULL COMMENT ''列表价文案'' AFTER `price_amount`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='banner'; SET @c='title';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `banner` ADD COLUMN `title` varchar(128) DEFAULT NULL COMMENT ''轮播主标题'' AFTER `link_id`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='banner'; SET @c='subtitle';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `banner` ADD COLUMN `subtitle` varchar(256) DEFAULT NULL AFTER `title`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='banner'; SET @c='sort_order';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `banner` ADD COLUMN `sort_order` int(11) NOT NULL DEFAULT 0 COMMENT ''越大越靠前'' AFTER `subtitle`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `banner` ADD KEY `idx_banner_sort` (`sort_order`,`id`)',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='banner' AND INDEX_NAME='idx_banner_sort');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='favorite'; SET @c='poi_id';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `favorite` ADD COLUMN `poi_id` bigint(20) DEFAULT NULL COMMENT ''统一 POI'' AFTER `scenic_id`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='comment'; SET @c='poi_id';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `comment` ADD COLUMN `poi_id` bigint(20) DEFAULT NULL AFTER `scenic_id`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @t='checkin'; SET @c='poi_id';
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `checkin` ADD COLUMN `poi_id` bigint(20) DEFAULT NULL AFTER `scenic_id`',
  'SELECT 1') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME=@t AND COLUMN_NAME=@c);
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

-- 索引（列已存在时单独补索引）
SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `favorite` ADD KEY `idx_favorite_poi` (`user_id`,`poi_id`)',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='favorite' AND INDEX_NAME='idx_favorite_poi');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `comment` ADD KEY `idx_comment_poi_status` (`poi_id`,`status`)',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='comment' AND INDEX_NAME='idx_comment_poi_status');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `checkin` ADD KEY `idx_checkin_poi` (`poi_id`)',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='checkin' AND INDEX_NAME='idx_checkin_poi');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

-- ---------------------------------------------------------------------------
-- 新表（与 data.sql 一致）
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
  `location` varchar(200) NOT NULL,
  `short_address` varchar(50) DEFAULT NULL,
  `short_intro` varchar(255) DEFAULT NULL,
  `description` text,
  `cover_images` text,
  `latitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT 'GCJ-02',
  `price_amount` decimal(10,2) DEFAULT NULL,
  `price_label` varchar(64) DEFAULT NULL COMMENT '如 ¥80/人，优先展示',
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

CREATE TABLE IF NOT EXISTS `poi_profile_hotel` (
  `poi_id` bigint(20) NOT NULL,
  `star_rating` tinyint(4) DEFAULT NULL,
  `chain_brand` varchar(64) DEFAULT NULL,
  `room_count` int(11) DEFAULT NULL,
  `check_in_time` varchar(8) NOT NULL DEFAULT '14:00',
  `check_out_time` varchar(8) NOT NULL DEFAULT '12:00',
  `breakfast_included` tinyint(1) DEFAULT NULL,
  `parking_available` tinyint(1) DEFAULT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `booking_channels` varchar(255) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  `remark` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pph_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_profile_food` (
  `poi_id` bigint(20) NOT NULL,
  `cuisine_tags` varchar(128) DEFAULT NULL,
  `per_capita_hint` varchar(64) DEFAULT NULL,
  `signature_dishes` varchar(255) DEFAULT NULL,
  `business_hours` varchar(128) DEFAULT NULL,
  `takeout_supported` tinyint(1) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppf_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_profile_library` (
  `poi_id` bigint(20) NOT NULL,
  `library_level` varchar(16) DEFAULT NULL,
  `access_mode` varchar(255) DEFAULT NULL,
  `open_hours_summary` varchar(255) DEFAULT NULL,
  `seats_public` int(11) DEFAULT NULL,
  `closed_monday` tinyint(1) NOT NULL DEFAULT 0,
  `wifi_available` tinyint(1) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppl_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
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
  `fee_hint` varchar(64) DEFAULT NULL,
  `organizer` varchar(128) DEFAULT NULL,
  `traffic_tip` varchar(255) DEFAULT NULL,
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

CREATE TABLE IF NOT EXISTS `strategy_user_like` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `strategy_id` bigint(20) NOT NULL,
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_strategy_user_like` (`user_id`,`strategy_id`),
  KEY `idx_strategy_user_like_sid` (`strategy_id`),
  CONSTRAINT `fk_sul_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sul_strategy` FOREIGN KEY (`strategy_id`) REFERENCES `strategy` (`id`) ON DELETE CASCADE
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

-- ---------------------------------------------------------------------------
-- 坐标回填（按名称，与 data.sql 种子一致；仅更新仍为空的行）
-- ---------------------------------------------------------------------------
UPDATE `scenic_spot` SET `latitude`=30.5470000, `longitude`=114.3038000 WHERE `name`='黄鹤楼' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5669000, `longitude`=114.3717000 WHERE `name`='东湖风景区' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5533000, `longitude`=114.2889000 WHERE `name`='武汉长江大桥' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5447000, `longitude`=114.3012000 WHERE `name`='户部巷' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5531000, `longitude`=114.2739000 WHERE `name`='古琴台' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5070000, `longitude`=114.4076000 WHERE `name`='光谷步行街' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.6003000, `longitude`=114.3074000 WHERE `name`='汉口江滩' AND (`latitude` IS NULL OR `longitude` IS NULL);
UPDATE `scenic_spot` SET `latitude`=30.5656000, `longitude`=114.3509000 WHERE `name`='湖北省博物馆' AND (`latitude` IS NULL OR `longitude` IS NULL);

-- ---------------------------------------------------------------------------
-- 种子与关联（幂等）
-- ---------------------------------------------------------------------------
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

INSERT INTO `activity` (`title`, `tag`, `venue_name`, `event_date`, `status`, `sort_weight`)
SELECT '武汉春季赏花季', '热门', '东湖风景区', '2026-04-15', 1, 10 FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `activity` WHERE `title` = '武汉春季赏花季' LIMIT 1);
INSERT INTO `activity` (`title`, `tag`, `venue_name`, `event_date`, `status`, `sort_weight`)
SELECT '非遗文化市集', '文化', '汉口江滩', '2026-04-20', 1, 9 FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `activity` WHERE `title` = '非遗文化市集' LIMIT 1);
INSERT INTO `activity` (`title`, `tag`, `venue_name`, `event_date`, `status`, `sort_weight`)
SELECT '亲子研学体验日', '亲子', '湖北省博物馆', '2026-04-25', 1, 8 FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `activity` WHERE `title` = '亲子研学体验日' LIMIT 1);

INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '武汉经典一日游路线', '黄鹤楼—省博—江滩，适合首次来汉游客', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg', '旅行达人小王', '经典必玩',
'上午从黄鹤楼登高望远；中午湖北省博物馆；傍晚汉口江滩。行程以当日预约与开放信息为准。', 328, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '武汉经典一日游路线' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '东湖骑行与赏花攻略', '绿道租车、樱园与磨山一线玩法', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', '本地向导', '休闲',
'春季绿道骑行与樱园路线建议早到；具体开放区域以景区公告为准。', 256, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '东湖骑行与赏花攻略' LIMIT 1);
UPDATE `strategy` SET `cover_image`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg', `author_name`='旅行达人小王', `content`=COALESCE(NULLIF(`content`,''), '上午从黄鹤楼登高望远；中午湖北省博物馆；傍晚汉口江滩。') WHERE `title`='武汉经典一日游路线';
UPDATE `strategy` SET `cover_image`='https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg', `content`=COALESCE(NULLIF(`content`,''), '春季绿道骑行与樱园路线建议早到。') WHERE `title`='东湖骑行与赏花攻略';

INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '江汉路·老租界午后漫步', '历史建筑、步行街与小巷咖啡', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg', '文艺青年', '文艺打卡', '江汉关至洞庭街一带适合慢走拍照；傍晚步行街亮灯后氛围更佳。', 412, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '江汉路·老租界午后漫步' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '粮道街过早美食地图', '热干面、豆皮、油饼包烧麦打卡顺序', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg', '吃货阿杰', '美食攻略', '建议早间抵达热门店铺减少排队；口味请按需调整。', 583, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '粮道街过早美食地图' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '周末遛娃：省博+江滩半日攻略', '预约、动线与休息点一篇说清', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg', '宝妈日记', '亲子游', '省博需提前预约；下午江滩开阔区域更适合亲子活动。', 512, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '周末遛娃：省博+江滩半日攻略' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '两江夜游与江滩灯光全指南', '游船班次、观景点与拍照机位', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg', '夜猫子K', '夜生活', '游船与江滩夜景请以运营方当日公示为准。', 367, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '两江夜游与江滩灯光全指南' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '光谷文艺书店与咖啡一日打卡', '步行街欧式街区+阅读空间', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg', '独立阅读者', '文艺打卡', '光谷步行街建筑与书店咖啡结合的一日慢游。', 289, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '光谷文艺书店与咖啡一日打卡' LIMIT 1);
INSERT INTO `strategy` (`title`, `summary`, `cover_image`, `author_name`, `tag`, `content`, `like_count`, `status`, `published_at`)
SELECT '武昌古城·昙华林慢行手记', '老街区、文创小店与城景步道', 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg', '武汉文旅', '经典必玩', '昙华林与周边街巷适合慢行；商铺营业时间以现场为准。', 445, 1, NOW() FROM (SELECT 1 AS `_`) AS `_seed`
WHERE NOT EXISTS (SELECT 1 FROM `strategy` WHERE `title` = '武昌古城·昙华林慢行手记' LIMIT 1);

INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '必游', 100, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 1 LIMIT 1;
INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '娱乐', 90, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 2 LIMIT 1;
INSERT IGNORE INTO `home_hot_poi` (`poi_id`, `slot_tag`, `slot_order`, `status`)
SELECT p.`id`, '文艺', 80, 1 FROM `poi_spot` p WHERE p.`legacy_scenic_id` = 8 LIMIT 1;

UPDATE `favorite` f INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = f.`scenic_id` SET f.`poi_id` = p.`id` WHERE f.`poi_id` IS NULL;
UPDATE `comment` c INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = c.`scenic_id` SET c.`poi_id` = p.`id` WHERE c.`poi_id` IS NULL;
UPDATE `checkin` k INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = k.`scenic_id` SET k.`poi_id` = p.`id` WHERE k.`poi_id` IS NULL;

-- 酒店/美食/图书馆等演示种子：继续执行 db/poi-phase2-category-seed.sql
