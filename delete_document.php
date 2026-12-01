<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}

verify_csrf();
$id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: 0;

$statement = db()->prepare('SELECT id, stored_name, uploaded_by, title FROM documents WHERE id = ?');
$statement->execute([$id]);
$doc = $statement->fetch();

if (!$doc) {
    set_flash('error', 'ไม่พบเอกสารที่ต้องการลบ');
    redirect('documents.php');
}

if (!can_manage_document($doc, $user)) {
    http_response_code(403);
    exit('คุณไม่มีสิทธิ์ลบเอกสารนี้');
}

try {
    $delete = db()->prepare('DELETE FROM documents WHERE id = ?');
    $delete->execute([$id]);

    $path = document_file_path($doc['stored_name']);
    if (is_file($path)) {
        unlink($path);
    }

    set_flash('success', 'ลบเอกสารเรียบร้อยแล้ว');
} catch (Throwable) {
    set_flash('error', 'ลบเอกสารไม่สำเร็จ');
}

redirect('documents.php');

