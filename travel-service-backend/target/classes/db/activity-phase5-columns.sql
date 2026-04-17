-- 已有库从旧版 activity 表升级：补充费用/主办/交通提示字段（重复执行若报 Duplicate column 可忽略）
USE travel_db;

ALTER TABLE `activity` ADD COLUMN `fee_hint` varchar(64) DEFAULT NULL COMMENT '费用提示' AFTER `description`;
ALTER TABLE `activity` ADD COLUMN `organizer` varchar(128) DEFAULT NULL AFTER `fee_hint`;
ALTER TABLE `activity` ADD COLUMN `traffic_tip` varchar(255) DEFAULT NULL AFTER `organizer`;
