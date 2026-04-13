
-- Create tables (run manually or via Flyway/Liquibase in prod)
CREATE DATABASE IF NOT EXISTS travel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE travel_db;

CREATE TABLE IF NOT EXISTS `user` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `openid` varchar(64) NOT NULL UNIQUE,
  `nickname` varchar(64) DEFAULT NULL,
  `avatar` varchar(2000) DEFAULT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 景点表：新增 short_address（简短地址）和 short_intro（简短介绍）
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
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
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

CREATE TABLE IF NOT EXISTS `comment` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `checkin` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `scenic_id` bigint(20) NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `feedback` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `content` text NOT NULL,
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data for Wuhan attractions - 更新为详细地址+简短地址，详细描述+简短描述
INSERT INTO scenic_spot (name, location, short_address, play_time, description, short_intro, cover_images, is_hot) VALUES
('黄鹤楼', 
 '武汉市武昌区蛇山西山坡特1号', 
 '武汉市武昌区',
 '2-3小时', 
 '黄鹤楼始建于三国时期，距今已有1700多年历史，是江南三大名楼之一。楼高51.4米，共五层，飞檐翘角，金碧辉煌。登楼远眺，武汉三镇尽收眼底，长江大桥横卧江面，令人心旷神怡。历代文人墨客在此留下无数诗篇，崔颢的《黄鹤楼》更是千古绝唱。', 
 '天下江山第一楼',
 'https://picsum.photos/id/1015/800/600,https://picsum.photos/id/1016/800/600', 
 1),

('东湖风景区', 
 '武汉市武昌区沿湖大道16号', 
 '武汉市武昌区',
 '3-4小时', 
 '东湖是中国最大的城中湖，水域面积达33平方公里，是杭州西湖的六倍。景区内樱花烂漫、荷花飘香，四季美景如画。听涛景区、磨山景区、落雁景区各具特色，是武汉市民休闲娱乐的首选之地，也是观赏日出日落的绝佳去处。', 
 '城中明珠春意浓',
 'https://picsum.photos/id/102/800/600,https://picsum.photos/id/103/800/600', 
 1),

('武汉长江大桥', 
 '武汉市武昌区临江大道与汉阳大道交汇处', 
 '武汉市武昌区',
 '1小时', 
 '武汉长江大桥建于1957年，是万里长江第一桥，也是新中国第一座公铁两用大桥。全长1670米，上层公路桥宽22.5米，下层铁路桥可同时通行两列火车。桥头堡设计采用中国民族风格，巍峨壮观，是武汉的地标性建筑。', 
 '万里长江第一桥',
 'https://picsum.photos/id/104/800/600', 
 1),

('户部巷', 
 '武汉市武昌区民主路与解放路交汇处', 
 '武汉市武昌区',
 '1-2小时', 
 '户部巷是武汉最著名的美食街，全长150米，汇聚了热干面、豆皮、面窝、糊汤粉等数十种汉味早点。清晨时分，巷内人头攒动，香气四溢，是体验武汉过早文化的最佳去处。百年老字号的技艺传承，让人品味地道的荆楚风味。', 
 '汉味早鲜香四溢',
 'https://picsum.photos/id/106/800/600,https://picsum.photos/id/107/800/600', 
 1),

('古琴台', 
 '武汉市汉阳区琴台大道10号', 
 '武汉市汉阳区',
 '1小时', 
 '古琴台是为纪念俞伯牙与钟子期高山流水遇知音的故事而建，始建于北宋时期。台内亭台楼阁错落有致，假山水池相映成趣。相传伯牙在此鼓琴，子期能听出高山流水之意，二人结为知音。这里是中国古代音乐文化的重要象征。', 
 '高山流水遇知音',
 'https://picsum.photos/id/108/800/600', 
 0),

('光谷步行街', 
 '武汉市洪山区珞喻路726号', 
 '武汉市洪山区',
 '2-3小时',
 '光谷步行街是世界城集团斥资数十亿打造的世界级商业综合体，全长1350米，是当今中国最长的步行街。欧式建筑林立，教堂、喷泉、雕塑点缀其间，夜晚灯光璀璨如梦如幻。集购物、餐饮、娱乐于一体，被誉为武汉最繁华的夜生活地标。',
 '繁华璀璨夜光谷',
 'https://picsum.photos/id/1005/800/600,https://picsum.photos/id/1006/800/600',
 1),

('汉口江滩', 
 '武汉市江岸区沿江大道与三阳路交汇处', 
 '武汉市江岸区',
 '2-3小时',
 '汉口江滩全长7公里，是亚洲最大的江滩公园。漫步江边，可欣赏长江两岸的壮丽风光，远眺黄鹤楼和龟山电视塔。江滩绿树成荫，广场开阔，是武汉市民晨练、散步、观江景的好去处。每当夜幕降临，灯光秀璀璨夺目。',
 '江风拂面赏美景',
 'https://picsum.photos/id/1011/800/600',
 1),

('湖北省博物馆', 
 '武汉市武昌区东湖路160号', 
 '武汉市武昌区',
 '3-4小时',
 '湖北省博物馆是国家一级博物馆，馆藏文物达24万余件，其中越王勾践剑、曾侯乙编钟、郧县人头骨化石等被列为镇馆之宝。编钟表演更是千古绝响，让游客领略先秦礼乐文化的博大精深。建筑外观庄重典雅，是了解荆楚文明的窗口。',
 '荆楚文明千年韵',
 'https://picsum.photos/id/1018/800/600,https://picsum.photos/id/1019/800/600',
 1);

INSERT INTO banner (image_url, link_type, link_id) VALUES
('https://picsum.photos/id/1015/800/400', 1, 1),
('https://picsum.photos/id/102/800/400', 1, 2),
('https://picsum.photos/id/104/800/400', 1, 3);
