-- 数据库迁移脚本: v1.1.0
-- 描述: 为 design_record 表增加 user_id 和 purchase_count 字段
-- 创建时间: 2026-04-13

USE `zhuzi_backend`;

-- 1. 新增 user_id 字段
-- 类型: INT UNSIGNED (10)
-- 约束: NOT NULL
-- 索引: 普通索引 idx_design_record_user_id
ALTER TABLE `design_record` 
ADD COLUMN `user_id` INT UNSIGNED NOT NULL COMMENT '原创作者用户ID' AFTER `id`,
ADD INDEX `idx_design_record_user_id` (`user_id`);

-- 2. 新增 purchase_count 字段
-- 类型: INT UNSIGNED (10)
-- 约束: DEFAULT 0, NOT NULL
ALTER TABLE `design_record` 
ADD COLUMN `purchase_count` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '设计购买累计次数' AFTER `is_public`;

-- [回滚语句]
-- ALTER TABLE `design_record` DROP INDEX `idx_design_record_user_id`;
-- ALTER TABLE `design_record` DROP COLUMN `user_id`;
-- ALTER TABLE `design_record` DROP COLUMN `purchase_count`;
