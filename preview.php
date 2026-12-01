<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT stored_name, mime_type, title, uploaded_by, status FROM media_files WHERE id = ?');
$statement->execute([$id]);
$media = $statement->fetch();
if (!$media) { http_response_code(404); exit('ไม่พบไฟล์'); }
if (!can_view_media($media, $user)) { http_response_code(404); exit('ไม่พบไฟล์'); }
if (!in_array($media['mime_type'], ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4'], true)) { http_response_code(415); exit('ไม่รองรับตัวอย่างไฟล์ชนิดนี้'); }
$path = media_file_path($media['stored_name']);
if (!is_file($path)) { http_response_code(404); exit('ไม่พบไฟล์ต้นฉบับ'); }
$isImage = str_starts_with($media['mime_type'], 'image/');
$isVideo = $media['mime_type'] === 'video/mp4';
$raw = (string) ($_GET['raw'] ?? '') === '1';
header('X-Content-Type-Options: nosniff');
if (!$raw) {
    $pageTitle = 'ดูตัวอย่างสื่อ';
    $mediaUrl = url('preview.php?id=' . $id . '&raw=1');
    require __DIR__ . '/includes/header.php';
    ?>
    <section class="page-heading preview-heading">
      <div>
        <p class="eyebrow">MEDIA PREVIEW</p>
        <h1><?= e($media['title']) ?></h1>
        <p class="muted"><?= $isImage ? 'รูปภาพ' : ($isVideo ? 'วิดีโอ MP4' : 'เอกสาร PDF') ?> · ตัวอย่างไฟล์ในคลังสื่อ</p>
      </div>
      <div class="preview-actions">
        <a class="button button-secondary" href="<?= e(url('media.php')) ?>"><span aria-hidden="true">←</span> กลับไปคลังสื่อ</a>
        <a class="button button-primary" href="<?= e(url('download.php?id=' . $id)) ?>"><span aria-hidden="true">↓</span> ดาวน์โหลด</a>
      </div>
    </section>
    <section class="asset-preview-panel panel">
      <div class="asset-preview-toolbar">
        <span class="asset-preview-indicator"><span></span> ตัวอย่างไฟล์</span>
        <span class="asset-preview-format"><?= $isImage ? 'IMAGE' : ($isVideo ? 'VIDEO · MP4' : 'DOCUMENT · PDF') ?></span>
      </div>
      <div class="asset-preview-stage <?= $isImage ? 'asset-preview-image' : '' ?>">
        <?php if ($isImage): ?>
          <img src="<?= e($mediaUrl) ?>" alt="<?= e($media['title']) ?>">
        <?php elseif ($isVideo): ?>
          <video controls playsinline preload="metadata"><source src="<?= e($mediaUrl) ?>" type="video/mp4">เบราว์เซอร์นี้ไม่รองรับการเล่นวิดีโอ MP4</video>
        <?php else: ?>
          <iframe src="<?= e($mediaUrl) ?>" title="ตัวอย่างเอกสาร <?= e($media['title']) ?>"></iframe>
        <?php endif; ?>
      </div>
    </section>
    <?php
    require __DIR__ . '/includes/footer.php';
    exit;
}
header("Content-Security-Policy: default-src 'none'; sandbox");
header('Content-Type: ' . $media['mime_type']);
header('Content-Disposition: inline');
$fileSize = filesize($path);
$start = 0;
$end = $fileSize - 1;
$range = $_SERVER['HTTP_RANGE'] ?? '';
if ($isVideo && $range !== '' && !str_contains($range, ',') && preg_match('/\Abytes=(\d*)-(\d*)\z/', trim($range), $matches)) {
    if ($matches[1] === '' && $matches[2] !== '') {
        $suffixLength = (int) $matches[2];
        if ($suffixLength > 0) {
            $start = max(0, $fileSize - $suffixLength);
        }
    } elseif ($matches[1] !== '') {
        $start = (int) $matches[1];
        if ($matches[2] !== '') {
            $end = min((int) $matches[2], $fileSize - 1);
        }
    }

    if ($fileSize === 0 || $start >= $fileSize || $start > $end) {
        http_response_code(416);
        header("Content-Range: bytes */{$fileSize}");
        exit;
    }

    http_response_code(206);
    header("Content-Range: bytes {$start}-{$end}/{$fileSize}");
}
header('Accept-Ranges: bytes');
header('Content-Length: ' . ($end - $start + 1));

if ($start === 0 && $end === $fileSize - 1) {
    readfile($path);
    exit;
}

$handle = fopen($path, 'rb');
if ($handle === false) {
    http_response_code(500);
    exit('ไม่สามารถอ่านไฟล์ได้');
}
fseek($handle, $start);
$remaining = $end - $start + 1;
while ($remaining > 0 && !feof($handle)) {
    $chunk = fread($handle, min(8192, $remaining));
    if ($chunk === false || $chunk === '') {
        break;
    }
    echo $chunk;
    $remaining -= strlen($chunk);
}
fclose($handle);
exit;
