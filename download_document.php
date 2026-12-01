<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT original_name, stored_name, mime_type, file_size, uploaded_by, status FROM documents WHERE id = ?');
$statement->execute([$id]);
$doc = $statement->fetch();

if (!$doc) {
    http_response_code(404);
    exit('ไม่พบเอกสาร');
}
if (!can_view_document($doc, $user)) {
    http_response_code(404);
    exit('ไม่พบเอกสาร');
}

$path = document_file_path($doc['stored_name']);
if (!is_file($path)) {
    http_response_code(404);
    exit('ไม่พบไฟล์เอกสารต้นฉบับบนเซิร์ฟเวอร์');
}

$filename = rawurlencode($doc['original_name']);
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/octet-stream');
header('Content-Length: ' . filesize($path));
header("Content-Disposition: attachment; filename=\"document\"; filename*=UTF-8''{$filename}");
readfile($path);
exit;

