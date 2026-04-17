-- 存量库：评论表增加攻略维度（与小程序攻略详情评论一致）
ALTER TABLE `comment`
  ADD COLUMN `strategy_id` bigint(20) DEFAULT NULL COMMENT '攻略评论时填；与 scenic/poi 互斥' AFTER `poi_id`;

ALTER TABLE `comment`
  ADD KEY `idx_comment_strategy_status` (`strategy_id`, `status`);
