-- 投诉反馈流程扩展：管理员公开回复 + 用户确认满意
-- 在已有库上执行一次（若列已存在会报错，可忽略或手动调整）

ALTER TABLE `feedback`
  ADD COLUMN `admin_reply` varchar(2000) DEFAULT NULL COMMENT '管理员对用户的公开回复' AFTER `handle_remark`,
  ADD COLUMN `admin_replied_at` datetime DEFAULT NULL COMMENT '管理员首次答复时间' AFTER `admin_reply`,
  ADD COLUMN `user_satisfied` tinyint(1) NOT NULL DEFAULT 0 COMMENT '用户是否已确认满意' AFTER `admin_replied_at`,
  ADD COLUMN `user_satisfied_at` datetime DEFAULT NULL COMMENT '用户确认满意时间' AFTER `user_satisfied`;

-- 若上段已执行过，可单独执行下面一段（用户「不满意」退回）
ALTER TABLE `feedback`
  ADD COLUMN `user_unsatisfied_at` datetime DEFAULT NULL COMMENT '用户点击不满意退回待处理' AFTER `user_satisfied_at`,
  ADD COLUMN `user_unsatisfied_note` varchar(500) DEFAULT NULL COMMENT '用户不满意补充说明' AFTER `user_unsatisfied_at`;
