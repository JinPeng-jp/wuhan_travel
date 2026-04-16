-- =============================================================================
-- Phase3：收藏/评论/打卡与 POI 对齐 + 四类业态扩展表（在 Phase1/2 之后执行）
-- 旧库若已有 uk_user_scenic：先回填 poi_id 再 DROP 索引并改列。
-- =============================================================================
USE travel_db;

-- 收藏：回填 poi_id
UPDATE `favorite` f INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = f.`scenic_id`
SET f.`poi_id` = p.`id`
WHERE f.`poi_id` IS NULL AND f.`scenic_id` IS NOT NULL;

-- 评论/打卡：回填 poi_id（与 Phase1 重复执行无害）
UPDATE `comment` c INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = c.`scenic_id` SET c.`poi_id` = p.`id` WHERE c.`poi_id` IS NULL;
UPDATE `checkin` k INNER JOIN `poi_spot` p ON p.`legacy_scenic_id` = k.`scenic_id` SET k.`poi_id` = p.`id` WHERE k.`poi_id` IS NULL;

-- 删除旧唯一索引（若存在）
SET @db := DATABASE();
SET @sql := (SELECT IF(COUNT(*)>0,
  'ALTER TABLE `favorite` DROP INDEX `uk_user_scenic`',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='favorite' AND INDEX_NAME='uk_user_scenic');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

-- scenic_id 可空；poi_id 非空（新收藏必须带 poi_id）
ALTER TABLE `favorite` MODIFY `scenic_id` bigint(20) DEFAULT NULL COMMENT '景点收藏时填';
ALTER TABLE `favorite` MODIFY `poi_id` bigint(20) NOT NULL COMMENT '收藏主维度';

SET @sql := (SELECT IF(COUNT(*)=0,
  'ALTER TABLE `favorite` ADD UNIQUE KEY `uk_user_poi` (`user_id`,`poi_id`)',
  'SELECT 1') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='favorite' AND INDEX_NAME='uk_user_poi');
PREPARE _s FROM @sql; EXECUTE _s; DEALLOCATE PREPARE _s;

ALTER TABLE `comment` MODIFY `scenic_id` bigint(20) DEFAULT NULL;
ALTER TABLE `checkin` MODIFY `scenic_id` bigint(20) DEFAULT NULL;

-- 四类扩展表（与 data.sql 一致，IF NOT EXISTS）
CREATE TABLE IF NOT EXISTS `poi_profile_shop` (
  `poi_id` bigint(20) NOT NULL,
  `mall_format` varchar(32) DEFAULT NULL,
  `anchor_tenants` varchar(500) DEFAULT NULL,
  `business_hours` varchar(128) DEFAULT NULL,
  `parking_hint` varchar(255) DEFAULT NULL,
  `recommended_visit` varchar(64) DEFAULT NULL,
  `duty_free_flag` tinyint(1) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pps_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_profile_museum` (
  `poi_id` bigint(20) NOT NULL,
  `museum_level` varchar(16) DEFAULT NULL,
  `collection_theme` varchar(255) DEFAULT NULL,
  `ticket_note` varchar(500) DEFAULT NULL,
  `reservation_required` tinyint(1) DEFAULT NULL,
  `audio_guide_available` tinyint(1) DEFAULT NULL,
  `recommended_visit` varchar(64) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppm_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_profile_park` (
  `poi_id` bigint(20) NOT NULL,
  `park_kind` varchar(32) DEFAULT NULL,
  `area_hectare` decimal(10,2) DEFAULT NULL,
  `highlight_facilities` varchar(500) DEFAULT NULL,
  `night_lighting` tinyint(1) DEFAULT NULL,
  `recommended_visit` varchar(64) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_pppk_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `poi_profile_show` (
  `poi_id` bigint(20) NOT NULL,
  `venue_kind` varchar(32) DEFAULT NULL,
  `typical_show_types` varchar(255) DEFAULT NULL,
  `seat_zone_hint` varchar(128) DEFAULT NULL,
  `ticketing_channels` varchar(255) DEFAULT NULL,
  `recommended_visit` varchar(64) DEFAULT NULL,
  `data_source` varchar(128) DEFAULT NULL,
  PRIMARY KEY (`poi_id`),
  CONSTRAINT `fk_ppsh_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
