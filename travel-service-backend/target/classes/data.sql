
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
  `link_type` int(11) DEFAULT 1,
  `link_id` bigint(20) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `favorite` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_scenic` (`user_id`,`scenic_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评论：status 1正常 2屏蔽 3软删（用户端仅展示 1）
CREATE TABLE IF NOT EXISTS `comment` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 1 COMMENT '1正常 2屏蔽 3软删',
  `hidden_reason` varchar(500) DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by_admin_id` bigint(20) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comment_scenic_status` (`scenic_id`,`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `checkin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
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

-- Seed data for Wuhan attractions
INSERT INTO scenic_spot (name, location, short_address, play_time, description, short_intro, cover_images, is_hot) VALUES
('黄鹤楼', 
 '武汉市武昌区蛇山西山坡特1号', 
 '武汉市武昌区',
 '2-3小时', 
 '黄鹤楼始建于三国时期，距今已有1700多年历史，是江南三大名楼之一。楼高51.4米，共五层，飞檐翘角，金碧辉煌。登楼远眺，武汉三镇尽收眼底，长江大桥横卧江面，令人心旷神怡。历代文人墨客在此留下无数诗篇，崔颢的《黄鹤楼》更是千古绝唱。', 
 '天下江山第一楼',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_1_2.jpg',
 1),

('东湖风景区', 
 '武汉市武昌区沿湖大道16号', 
 '武汉市武昌区',
 '3-4小时', 
 '东湖是中国最大的城中湖，水域面积达33平方公里，是杭州西湖的六倍。景区内樱花烂漫、荷花飘香，四季美景如画。听涛景区、磨山景区、落雁景区各具特色，是武汉市民休闲娱乐的首选之地，也是观赏日出日落的绝佳去处。', 
 '城中明珠春意浓',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_2_2.jpg',
 1),

('武汉长江大桥', 
 '武汉市武昌区临江大道与汉阳大道交汇处', 
 '武汉市武昌区',
 '1小时', 
 '武汉长江大桥建于1957年，是万里长江第一桥，也是新中国第一座公铁两用大桥。全长1670米，上层公路桥宽22.5米，下层铁路桥可同时通行两列火车。桥头堡设计采用中国民族风格，巍峨壮观，是武汉的地标性建筑。', 
 '万里长江第一桥',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_3_2.jpg',
 1),

('户部巷', 
 '武汉市武昌区民主路与解放路交汇处', 
 '武汉市武昌区',
 '1-2小时', 
 '户部巷是武汉最著名的美食街，全长150米，汇聚了热干面、豆皮、面窝、糊汤粉等数十种汉味早点。清晨时分，巷内人头攒动，香气四溢，是体验武汉过早文化的最佳去处。百年老字号的技艺传承，让人品味地道的荆楚风味。', 
 '汉味早鲜香四溢',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_4_2.jpg',
 1),

('古琴台', 
 '武汉市汉阳区琴台大道10号', 
 '武汉市汉阳区',
 '1小时', 
 '古琴台是为纪念俞伯牙与钟子期高山流水遇知音的故事而建，始建于北宋时期。台内亭台楼阁错落有致，假山水池相映成趣。相传伯牙在此鼓琴，子期能听出高山流水之意，二人结为知音。这里是中国古代音乐文化的重要象征。', 
 '高山流水遇知音',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_5_2.jpg',
 0),

('光谷步行街', 
 '武汉市洪山区珞喻路726号', 
 '武汉市洪山区',
 '2-3小时',
 '光谷步行街是世界城集团斥资数十亿打造的世界级商业综合体，全长1350米，是当今中国最长的步行街。欧式建筑林立，教堂、喷泉、雕塑点缀其间，夜晚灯光璀璨如梦如幻。集购物、餐饮、娱乐于一体，被誉为武汉最繁华的夜生活地标。',
 '繁华璀璨夜光谷',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_6_2.jpg',
 1),

('汉口江滩', 
 '武汉市江岸区沿江大道与三阳路交汇处', 
 '武汉市江岸区',
 '2-3小时',
 '汉口江滩全长7公里，是亚洲最大的江滩公园。漫步江边，可欣赏长江两岸的壮丽风光，远眺黄鹤楼和龟山电视塔。江滩绿树成荫，广场开阔，是武汉市民晨练、散步、观江景的好去处。每当夜幕降临，灯光秀璀璨夺目。',
 '江风拂面赏美景',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_7_2.jpg',
 1),

('湖北省博物馆', 
 '武汉市武昌区东湖路160号', 
 '武汉市武昌区',
 '3-4小时',
 '湖北省博物馆是国家一级博物馆，馆藏文物达24万余件，其中越王勾践剑、曾侯乙编钟、郧县人头骨化石等被列为镇馆之宝。编钟表演更是千古绝响，让游客领略先秦礼乐文化的博大精深。建筑外观庄重典雅，是了解荆楚文明的窗口。',
 '荆楚文明千年韵',
 'https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_1.jpg,https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/scenic_8_2.jpg',
 1);

INSERT INTO banner (image_url, link_type, link_id) VALUES
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_1.jpg', 1, 1),
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_2.jpg', 1, 2),
('https://jp-java-01.oss-cn-beijing.aliyuncs.com/figure/banner_3.jpg', 1, 3);

-- ---------------------------------------------------------------------------
-- 结构升级（在「已有旧表、CREATE IF NOT EXISTS 不会改表」时执行；重复执行报错可忽略已存在列）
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
