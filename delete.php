<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('Method Not Allowed'); }
verify_csrf();
$id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT id, stored_name, uploaded_by FROM media_files WHERE id = ?');
$statement->execute([$id]);
$media = $statement->fetch();
if (!$media) { set_flash('error', 'ไม่พบไฟล์ที่ต้องการลบ'); redirect('media.php'); }
if (!can_manage_media($media, $user)) { http_response_code(403); exit('คุณไม่มีสิทธิ์ลบไฟล์นี้'); }
try {
    $delete = db()->prepare('DELETE FROM media_files WHERE id = ?');
    $delete->execute([$id]);
    $path = media_file_path($media['stored_name']);
    if (is_file($path)) { unlink($path); }
    set_flash('success', 'ลบไฟล์เรียบร้อยแล้ว');
} catch (Throwable) {
    set_flash('error', 'ลบไฟล์ไม่สำเร็จ');
}
redirect('media.php');
