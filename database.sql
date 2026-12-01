CREATE DATABASE IF NOT EXISTS naff_media_library
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE naff_media_library;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'staff') NOT NULL DEFAULT 'staff',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role_active (role, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS media_files (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NOT NULL,
  uploaded_by BIGINT UNSIGNED NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(80) NOT NULL UNIQUE,
  mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_media_category (category_id),
  INDEX idx_media_uploader (uploaded_by),
  INDEX idx_media_created (created_at),
  INDEX idx_media_title (title),
  INDEX idx_media_status_created (status, created_at),
  CONSTRAINT fk_media_category FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_media_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS document_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT IGNORE INTO document_categories (name, description) VALUES
  ('รายงาน', 'รายงานผลการดำเนินงานและสรุปข้อมูล'),
  ('สัญญา', 'สัญญาและข้อตกลง'),
  ('คู่มือ', 'คู่มือและเอกสารวิธีปฏิบัติงาน'),
  ('แบบฟอร์ม', 'แบบฟอร์มสำหรับกรอกหรือใช้งาน'),
  ('ทั่วไป', 'เอกสารอื่น ๆ ที่ยังไม่ได้จัดหมวดหมู่');

CREATE TABLE IF NOT EXISTS documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  uploaded_by BIGINT UNSIGNED NULL,
  category_id BIGINT UNSIGNED NOT NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  title VARCHAR(180) NOT NULL,
  description TEXT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL UNIQUE,
  extension VARCHAR(10) NOT NULL,
  mime_type VARCHAR(150) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_documents_category (category_id),
  INDEX idx_documents_extension (extension),
  INDEX idx_documents_uploaded_by (uploaded_by),
  INDEX idx_documents_created_at (created_at),
  INDEX idx_documents_status_created (status, created_at),
  CONSTRAINT fk_document_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_document_category FOREIGN KEY (category_id) REFERENCES document_categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

INSERT IGNORE INTO categories (name, description) VALUES
  ('โปรโมชัน', 'สื่อสำหรับแคมเปญและโปรโมชัน'),
  ('สินค้า', 'ภาพและวิดีโอผลิตภัณฑ์'),
  ('TikTok Live', 'สื่อสำหรับ TikTok Live'),
  ('วิดีโอ', 'วิดีโอประชาสัมพันธ์');
