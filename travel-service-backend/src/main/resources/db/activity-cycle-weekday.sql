-- 活动：周期性「每周几」（1=周一 … 7=周日）。已存在列时请勿重复执行。
ALTER TABLE `activity`
    ADD COLUMN `cycle_weekday` tinyint DEFAULT NULL COMMENT '1=周一..7=周日' AFTER `event_date`;

UPDATE `activity`
SET `cycle_weekday` = WEEKDAY(`event_date`) + 1
WHERE `event_date` IS NOT NULL
  AND (`cycle_weekday` IS NULL OR `cycle_weekday` = 0);
