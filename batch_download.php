<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}
verify_csrf();

$ids = $_POST['ids'] ?? [];
if (!is_array($ids) || empty($ids)) {
    set_flash('error', 'กรุณาเลือกไฟล์ที่ต้องการดาวน์โหลดอย่างน้อย 1 ไฟล์');
    redirect('media.php');
}

$idList = array_filter(array_map('intval', $ids));
if (empty($idList)) {
    set_flash('error', 'ไม่พบไฟล์ที่เลือก');
    redirect('media.php');
}

$pdo = db();
$inPlaceholders = implode(',', array_fill(0, count($idList), '?'));
$sql = "SELECT id, title, original_name, stored_name FROM media_files WHERE id IN ($inPlaceholders)";
$queryParams = $idList;
if ($user['role'] !== 'admin') {
    $sql .= " AND (status = 'published' OR uploaded_by = ?)";
    $queryParams[] = $user['id'];
}
$stmt = $pdo->prepare($sql);
$stmt->execute($queryParams);
$files = $stmt->fetchAll();

if (empty($files)) {
    set_flash('error', 'ไม่พบไฟล์ที่เลือกในระบบ');
    redirect('media.php');
}

if (!class_exists('ZipArchive')) {
    set_flash('error', 'ระบบเซิร์ฟเวอร์ยังไม่รองรับการบีบอัดไฟล์ ZIP');
    redirect('media.php');
}

$zip = new ZipArchive();
$tempZipPath = tempnam(sys_get_temp_dir(), 'naff_zip_');
if ($zip->open($tempZipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
    set_flash('error', 'ไม่สามารถสร้างไฟล์ ZIP ได้');
    redirect('media.php');
}

$usedNames = [];
$addedCount = 0;
foreach ($files as $file) {
    $filePath = UPLOAD_DIRECTORY . '/' . $file['stored_name'];
    if (file_exists($filePath) && is_readable($filePath)) {
        $entryName = $file['original_name'];
        if (isset($usedNames[$entryName])) {
            $usedNames[$entryName]++;
            $ext = pathinfo($entryName, PATHINFO_EXTENSION);
            $base = pathinfo($entryName, PATHINFO_FILENAME);
            $entryName = $base . '_' . $usedNames[$entryName] . ($ext ? '.' . $ext : '');
        } else {
            $usedNames[$entryName] = 1;
        }
        $zip->addFile($filePath, $entryName);
        $addedCount++;
    }
}
$zip->close();

if ($addedCount === 0) {
    @unlink($tempZipPath);
    set_flash('error', 'ไม่พบไฟล์ต้นฉบับบนเซิร์ฟเวอร์');
    redirect('media.php');
}

$downloadName = 'NAFF_Media_Download_' . date('Ymd_His') . '.zip';
header('Content-Type: application/zip');
header('Content-Disposition: attachment; filename="' . $downloadName . '"');
header('Content-Length: ' . filesize($tempZipPath));
header('Pragma: no-cache');
header('Expires: 0');
readfile($tempZipPath);
@unlink($tempZipPath);
exit;
