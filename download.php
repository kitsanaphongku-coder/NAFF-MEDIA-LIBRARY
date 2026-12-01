<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT original_name, stored_name, mime_type, file_size, uploaded_by, status FROM media_files WHERE id = ?');
$statement->execute([$id]);
$media = $statement->fetch();
if (!$media) { http_response_code(404); exit('ไม่พบไฟล์'); }
if (!can_view_media($media, $user)) { http_response_code(404); exit('ไม่พบไฟล์'); }
$path = media_file_path($media['stored_name']);
if (!is_file($path)) { http_response_code(404); exit('ไม่พบไฟล์ต้นฉบับ'); }
$filename = rawurlencode($media['original_name']);
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/octet-stream');
header('Content-Length: ' . filesize($path));
header("Content-Disposition: attachment; filename=\"media\"; filename*=UTF-8''{$filename}");
readfile($path);
exit;
