-- 玩转武汉：地点多标签（tag_code 与 poi_category.code 一致，便于小程序沿用原 categoryCode）
-- 已有库执行一次即可；新库也可通过 data.sql 末尾段落建表+回填。

CREATE TABLE IF NOT EXISTS `poi_spot_tag` (
  `poi_id` bigint(20) NOT NULL,
  `tag_code` varchar(32) NOT NULL,
  PRIMARY KEY (`poi_id`, `tag_code`),
  KEY `idx_pst_tag` (`tag_code`),
  CONSTRAINT `fk_pst_poi` FOREIGN KEY (`poi_id`) REFERENCES `poi_spot` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO `poi_spot_tag` (`poi_id`, `tag_code`)
SELECT p.`id`, UPPER(TRIM(c.`code`))
FROM `poi_spot` p
         INNER JOIN `poi_category` c ON c.`id` = p.`category_id`;
