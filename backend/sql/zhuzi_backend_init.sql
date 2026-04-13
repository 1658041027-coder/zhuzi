CREATE DATABASE IF NOT EXISTS `zhuzi_backend`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;

USE `zhuzi_backend`;

CREATE TABLE IF NOT EXISTS `design_record` (
  `id` VARCHAR(64) NOT NULL COMMENT '设计记录主键',
  `route_key` VARCHAR(32) NOT NULL COMMENT '前端来源路由，当前支持 / 和 /sandbox',
  `route_label` VARCHAR(64) NOT NULL COMMENT '前端展示路由名',
  `design_name` VARCHAR(128) NOT NULL COMMENT '设计名称',
  `bead_count` INT NOT NULL COMMENT '珠子总数',
  `bead_name_summary` VARCHAR(255) NOT NULL COMMENT '珠子名称摘要',
  `cover_image` LONGTEXT DEFAULT NULL COMMENT '封面图 Base64 数据',
  `bead_names_json` LONGTEXT NOT NULL COMMENT '珠子名称 JSON 数组',
  `beads_json` LONGTEXT NOT NULL COMMENT '珠子详情 JSON 数组',
  `is_public` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否公开到灵感页面',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_design_record_route_updated_at` (`route_key`, `updated_at` DESC),
  KEY `idx_design_record_updated_at` (`updated_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设计保存记录表';

CREATE TABLE IF NOT EXISTS `sandbox_price_catalog` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `code` VARCHAR(64) NOT NULL COMMENT '价格项编码',
  `name` VARCHAR(128) NOT NULL COMMENT '价格项名称',
  `aliases_json` TEXT NOT NULL COMMENT '别名 JSON 数组',
  `unit_price_yuan` DECIMAL(10,2) NOT NULL COMMENT '单价（元）',
  `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_sandbox_price_catalog_code` (`code`),
  KEY `idx_sandbox_price_catalog_enabled_code` (`enabled`, `code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='沙盒价格表';

CREATE TABLE IF NOT EXISTS `admin_user` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `username` VARCHAR(64) NOT NULL COMMENT '管理员账号',
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'BCrypt 密码摘要',
  `display_name` VARCHAR(64) NOT NULL COMMENT '管理员显示名',
  `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `last_login_at` DATETIME(3) DEFAULT NULL COMMENT '最近登录时间',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_user_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台管理员账号表';

CREATE TABLE IF NOT EXISTS `beads` (
  `id` BIGINT NOT NULL COMMENT '固定槽位主键',
  `type` VARCHAR(50) NOT NULL COMMENT '珠子类型',
  `name` VARCHAR(80) NOT NULL COMMENT '珠子名称',
  `color` VARCHAR(30) NOT NULL COMMENT '色值或色系',
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '价格',
  `sequence` INT NOT NULL DEFAULT 0 COMMENT '排序序列',
  `size` DECIMAL(5,2) NOT NULL COMMENT '尺寸（mm）',
  `image_url` VARCHAR(255) NOT NULL COMMENT '图片地址',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='H5 六个固定珠子槽位配置表';

CREATE TABLE IF NOT EXISTS `bead_category` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `category_kind` VARCHAR(20) NOT NULL COMMENT '分类类型：TYPE/COLOR',
  `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
  `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序值',
  `enabled` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '是否启用',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bead_category_kind_name` (`category_kind`, `name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='珠子类型与色系分类表';

CREATE TABLE IF NOT EXISTS `customer_service` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `name` VARCHAR(100) NOT NULL COMMENT '客服名称',
  `qr_code_url` VARCHAR(500) NOT NULL COMMENT '客服二维码图片地址',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服信息表';

CREATE TABLE IF NOT EXISTS `user_address` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `user_id` BIGINT NOT NULL COMMENT '所属用户编号',
  `recipient_name` VARCHAR(20) NOT NULL COMMENT '收货人姓名',
  `phone` VARCHAR(11) NOT NULL COMMENT '手机号',
  `province` VARCHAR(20) NOT NULL COMMENT '省份',
  `city` VARCHAR(20) NOT NULL COMMENT '城市',
  `district` VARCHAR(20) NOT NULL COMMENT '区县',
  `detail_address` VARCHAR(120) NOT NULL COMMENT '详细地址',
  `is_default` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否默认地址',
  `deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '逻辑删除标记',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_address_user_default_updated` (`user_id`, `is_default`, `updated_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户收货地址表';

CREATE TABLE IF NOT EXISTS `tutorial` (
  `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '主键',
  `title` VARCHAR(120) NOT NULL COMMENT '教程标题',
  `content_html` LONGTEXT NOT NULL COMMENT '富文本正文 HTML',
  `content_preview` VARCHAR(500) NOT NULL COMMENT '正文预览摘要',
  `cover_image_url` VARCHAR(500) NULL COMMENT '封面图地址',
  `status` VARCHAR(20) NOT NULL COMMENT '教程状态：DRAFT/PUBLISHED',
  `image_items_json` LONGTEXT NOT NULL COMMENT '教程图片资源 JSON',
  `deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '逻辑删除标记',
  `created_at` DATETIME(3) NOT NULL COMMENT '创建时间',
  `updated_at` DATETIME(3) NOT NULL COMMENT '更新时间',
  `published_at` DATETIME(3) NULL COMMENT '发布时间',
  PRIMARY KEY (`id`),
  KEY `idx_tutorial_deleted_updated` (`deleted`, `updated_at` DESC),
  KEY `idx_tutorial_status_updated` (`status`, `updated_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='串珠教程表';

INSERT INTO `sandbox_price_catalog`
  (`code`, `name`, `aliases_json`, `unit_price_yuan`, `enabled`, `created_at`, `updated_at`)
VALUES
  ('white-crystal-a', '白水晶A', JSON_ARRAY('白水晶A'), 0.20, 1, NOW(3), NOW(3)),
  ('white-crystal-aa', '白水晶AA', JSON_ARRAY('白水晶AA'), 5.00, 1, NOW(3), NOW(3)),
  ('white-agate', '白阿塞', JSON_ARRAY('白阿塞'), 4.00, 1, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `aliases_json` = VALUES(`aliases_json`),
  `unit_price_yuan` = VALUES(`unit_price_yuan`),
  `enabled` = VALUES(`enabled`),
  `updated_at` = VALUES(`updated_at`);

INSERT INTO `admin_user`
  (`username`, `password_hash`, `display_name`, `enabled`, `created_at`, `updated_at`)
VALUES
  ('admin', '$2a$10$M8QdF3xS2dQ5M1QmM6iG2ekj5vJzv2Y2X2Yx6L2J7m9vK0W0Y6D7G', '系统管理员', 1, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE
  `password_hash` = VALUES(`password_hash`),
  `display_name` = VALUES(`display_name`),
  `enabled` = VALUES(`enabled`),
  `updated_at` = VALUES(`updated_at`);

INSERT INTO `beads`
  (`id`, `type`, `name`, `color`, `price`, `sequence`, `size`, `image_url`, `updated_at`)
VALUES
  (1, '水晶', '白水晶', '#F2F4F8', 0.00, 1, 6.0, 'https://dummyimage.com/120x120/f2f4f8/333333.png&text=crystal', NOW(3)),
  (2, '沉香', '沉香珠', '#8B5E3C', 0.00, 2, 8.0, 'https://dummyimage.com/120x120/8b5e3c/ffffff.png&text=agar', NOW(3)),
  (3, '菩提', '菩提子', '#C9B58F', 0.00, 3, 7.0, 'https://dummyimage.com/120x120/c9b58f/333333.png&text=bodhi', NOW(3)),
  (4, '文玩', '文玩珠', '#7D8C6B', 0.00, 4, 10.0, 'https://dummyimage.com/120x120/7d8c6b/ffffff.png&text=craft', NOW(3)),
  (5, '配饰', '配饰珠', '#E6B85C', 0.00, 5, 5.0, 'https://dummyimage.com/120x120/e6b85c/333333.png&text=orn', NOW(3)),
  (6, '白色系', '白色系珠', '#F7F7F2', 0.00, 6, 6.5, 'https://dummyimage.com/120x120/f7f7f2/333333.png&text=white', NOW(3))
ON DUPLICATE KEY UPDATE
  `type` = VALUES(`type`),
  `name` = VALUES(`name`),
  `color` = VALUES(`color`),
  `price` = VALUES(`price`),
  `sequence` = VALUES(`sequence`),
  `size` = VALUES(`size`),
  `image_url` = VALUES(`image_url`),
  `updated_at` = VALUES(`updated_at`);

INSERT INTO `bead_category`
  (`category_kind`, `name`, `sort_order`, `enabled`, `created_at`, `updated_at`)
VALUES
  ('TYPE', '水晶', 10, 1, NOW(3), NOW(3)),
  ('TYPE', '沉香', 20, 1, NOW(3), NOW(3)),
  ('TYPE', '菩提', 30, 1, NOW(3), NOW(3)),
  ('TYPE', '文玩', 40, 1, NOW(3), NOW(3)),
  ('TYPE', '配饰', 50, 1, NOW(3), NOW(3)),
  ('COLOR', '白色系', 10, 1, NOW(3), NOW(3)),
  ('COLOR', '绿色系', 20, 1, NOW(3), NOW(3)),
  ('COLOR', '紫色系', 30, 1, NOW(3), NOW(3))
ON DUPLICATE KEY UPDATE
  `sort_order` = VALUES(`sort_order`),
  `enabled` = VALUES(`enabled`),
  `updated_at` = VALUES(`updated_at`);
