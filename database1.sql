-- ==========================================
-- BLOOMA FLOWER SHOP — database.sql (updated)
-- Run this file once to set up your database
-- ==========================================

-- Create & use database
CREATE DATABASE IF NOT EXISTS shop
 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shop;

-- =====================
-- TABLE: users  (NEW)
-- =====================
CREATE TABLE IF NOT EXISTS users (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    username     VARCHAR(50)  NOT NULL UNIQUE,
    email        VARCHAR(200) NOT NULL UNIQUE,
    password     VARCHAR(255) NOT NULL,
    full_name    VARCHAR(150) DEFAULT '',
    phone        VARCHAR(20)  DEFAULT '',
    created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_email (email)
);

-- =====================
-- TABLE: products
-- =====================
CREATE TABLE IF NOT EXISTS products (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(150)   NOT NULL,
    emoji       VARCHAR(10)    NOT NULL,
    description TEXT,
    category    ENUM('bouquet','single','arrangement') NOT NULL DEFAULT 'bouquet',
    price       DECIMAL(10,2)  NOT NULL,
    badge       VARCHAR(50)    DEFAULT NULL,
    stock       INT            NOT NULL DEFAULT 100,
    is_active   TINYINT(1)     NOT NULL DEFAULT 1,
    created_at  DATETIME       DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================
-- TABLE: orders
-- =====================
CREATE TABLE IF NOT EXISTS orders (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT           DEFAULT NULL,         -- optional, links to users table
    name          VARCHAR(150)  NOT NULL,
    phone         VARCHAR(20)   NOT NULL,
    email         VARCHAR(200)  NOT NULL,
    address       TEXT          NOT NULL,
    delivery_time VARCHAR(100)  NOT NULL,
    message       TEXT          DEFAULT NULL,
    items         JSON          NOT NULL,
    total         DECIMAL(10,2) NOT NULL,
    status        ENUM('pending','confirmed','out_for_delivery','delivered','cancelled')
                                NOT NULL DEFAULT 'pending',
    created_at    DATETIME      DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email  (email),
    INDEX idx_status (status),
    INDEX idx_date   (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- =====================
-- TABLE: contact_messages
-- =====================
CREATE TABLE IF NOT EXISTS contact_messages (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    email      VARCHAR(200) NOT NULL,
    subject    VARCHAR(255) DEFAULT 'No Subject',
    message    TEXT         NOT NULL,
    is_read    TINYINT(1)   NOT NULL DEFAULT 0,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email  (email),
    INDEX idx_unread (is_read)
);

-- =====================
-- TABLE: wishlists
-- =====================
CREATE TABLE IF NOT EXISTS wishlists (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    product_id INT          NOT NULL,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_wish (session_id, product_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);




