-- 存量库：补充攻略点赞去重表（与 data.sql / poi-phase1-incremental 一致）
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
