-- 数据库初始化脚本

CREATE DATABASE IF NOT EXISTS `zhuzi_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `zhuzi_db`;

-- 核心用户表
CREATE TABLE IF NOT EXISTS `users` (
    `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `nickname` VARCHAR(50),
    `phone` VARCHAR(20) UNIQUE,
    `password` VARCHAR(120) NOT NULL,
    `avatar_url` VARCHAR(255),
    `role` VARCHAR(255) NOT NULL DEFAULT 'ROLE_USER',
    `deleted` BIT(1) NOT NULL DEFAULT 0,
    `failed_login_attempts` INT NOT NULL DEFAULT 0,
    `captcha_required` BIT(1) NOT NULL DEFAULT 0,
    `locked_until` DATETIME(6),
    `last_login_at` DATETIME(6),
    `password_updated_at` DATETIME(6),
    `agreement_accepted_at` DATETIME(6),
    `privacy_accepted_at` DATETIME(6),
    `refresh_token_hash` VARCHAR(255),
    `refresh_token_expires_at` DATETIME(6),
    `created_at` DATETIME(6),
    `updated_at` DATETIME(6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `phone` VARCHAR(20) UNIQUE;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `failed_login_attempts` INT NOT NULL DEFAULT 0;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `captcha_required` BIT(1) NOT NULL DEFAULT 0;
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `locked_until` DATETIME(6);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `last_login_at` DATETIME(6);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `password_updated_at` DATETIME(6);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `agreement_accepted_at` DATETIME(6);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `privacy_accepted_at` DATETIME(6);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `refresh_token_hash` VARCHAR(255);
ALTER TABLE `users` ADD COLUMN IF NOT EXISTS `refresh_token_expires_at` DATETIME(6);

-- 其他表（设计、配置等）由 JPA 自动更新
