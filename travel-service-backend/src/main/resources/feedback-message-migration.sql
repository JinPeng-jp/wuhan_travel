-- 投诉对话时间线（可与 feedback-flow-migration 分步执行）
CREATE TABLE IF NOT EXISTS `feedback_message` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `feedback_id` bigint(20) NOT NULL,
  `sender` varchar(16) NOT NULL COMMENT 'USER | ADMIN',
  `kind` varchar(32) NOT NULL COMMENT 'COMPLAINT|ADMIN_REPLY|USER_UNSATISFIED',
  `body` text NOT NULL,
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_feedback_message_fb` (`feedback_id`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 可选：为旧数据补一条「用户投诉」消息（无 message 行时详情页才能只靠子表展示）
-- INSERT INTO feedback_message (feedback_id, sender, kind, body, create_time)
-- SELECT f.id, 'USER', 'COMPLAINT', f.content, f.create_time
-- FROM feedback f
-- WHERE NOT EXISTS (SELECT 1 FROM feedback_message m WHERE m.feedback_id = f.id AND m.kind = 'COMPLAINT' LIMIT 1);
