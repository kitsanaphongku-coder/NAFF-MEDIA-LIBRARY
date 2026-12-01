<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}
verify_csrf();

$typeValue = $_POST['type'] ?? '';
$type = is_string($typeValue) ? $typeValue : '';
$id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: 0;
$targets = [
    'media' => ['table' => 'media_files', 'list' => 'media.php', 'label' => 'สื่อ'],
    'document' => ['table' => 'documents', 'list' => 'documents.php', 'label' => 'เอกสาร'],
];
if (!isset($targets[$type]) || $id <= 0) {
    http_response_code(400);
    exit('คำขอไม่ถูกต้อง');
}

$target = $targets[$type];
$statement = db()->prepare("SELECT id, uploaded_by, status FROM {$target['table']} WHERE id = ?");
$statement->execute([$id]);
$item = $statement->fetch();
if (!$item) {
    set_flash('error', "ไม่พบ{$target['label']}ที่ต้องการเผยแพร่");
    redirect($target['list'] . '?status=draft');
}

$canManage = $type === 'media'
    ? can_manage_media($item, $user)
    : can_manage_document($item, $user);
if (!$canManage) {
    http_response_code(403);
    exit('คุณไม่มีสิทธิ์เผยแพร่รายการนี้');
}
if ($item['status'] !== 'draft') {
    set_flash('error', "{$target['label']}นี้ไม่ได้อยู่ในสถานะแบบร่าง");
    redirect($target['list']);
}

$update = db()->prepare("UPDATE {$target['table']} SET status = 'published' WHERE id = ? AND status = 'draft'");
$update->execute([$id]);
if ($update->rowCount() !== 1) {
    set_flash('error', "เผยแพร่{$target['label']}ไม่สำเร็จ กรุณาลองอีกครั้ง");
    redirect($target['list'] . '?status=draft');
}

set_flash('success', "เผยแพร่{$target['label']}เรียบร้อยแล้ว");
redirect($target['list']);
