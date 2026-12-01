ALTER TABLE media_files
  ADD COLUMN status ENUM('draft', 'published') NOT NULL DEFAULT 'published' AFTER uploaded_by,
  ADD INDEX idx_media_status_created (status, created_at);

ALTER TABLE documents
  ADD COLUMN status ENUM('draft', 'published') NOT NULL DEFAULT 'published' AFTER category_id,
  ADD INDEX idx_documents_status_created (status, created_at);
