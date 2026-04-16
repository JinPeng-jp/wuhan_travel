-- Phase2：景点参考价字段 + 酒店/美食/图书馆扩展表 + 多品类演示种子（在 Phase1 之后执行，可重复执行关键部分）
USE travel_db;

SET @db := DATABASE();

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

-- 扩展表定义与 data.sql 一致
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

UPDATE `scenic_spot` SET `price_amount`=70.00, `price_label`='¥70/人起' WHERE `name`='黄鹤楼';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='绿道免票·园中园另计' WHERE `name`='东湖风景区';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='桥面参观免费' WHERE `name`='武汉长江大桥';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='街区开放免费' WHERE `name`='户部巷';
UPDATE `scenic_spot` SET `price_amount`=15.00, `price_label`='¥15/人起' WHERE `name`='古琴台';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='街区开放免费' WHERE `name`='光谷步行街';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='公园免费开放' WHERE `name`='汉口江滩';
UPDATE `scenic_spot` SET `price_amount`=NULL, `price_label`='免费预约参观' WHERE `name`='湖北省博物馆';

UPDATE `poi_spot` p INNER JOIN `scenic_spot` s ON s.`id` = p.`legacy_scenic_id`
SET p.`price_amount` = s.`price_amount`, p.`price_label` = s.`price_label`
WHERE p.`legacy_scenic_id` IS NOT NULL;

-- 多品类种子（与 data.sql 同步；按店名幂等）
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
