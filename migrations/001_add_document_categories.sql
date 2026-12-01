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

ALTER TABLE documents
  ADD COLUMN category_id BIGINT UNSIGNED NULL AFTER uploaded_by;

UPDATE documents d
JOIN document_categories c ON c.name = 'ทั่วไป'
SET d.category_id = c.id
WHERE d.category_id IS NULL;

ALTER TABLE documents
  MODIFY category_id BIGINT UNSIGNED NOT NULL,
  ADD INDEX idx_documents_category (category_id),
  ADD CONSTRAINT fk_document_category FOREIGN KEY (category_id) REFERENCES document_categories(id)
    ON UPDATE CASCADE ON DELETE RESTRICT;
