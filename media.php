<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$pdo = db();
$categories = $pdo->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
$search = trim((string) ($_GET['q'] ?? ''));
$categoryId = filter_var($_GET['category'] ?? '', FILTER_VALIDATE_INT) ?: 0;
$dateFrom = (string) ($_GET['from'] ?? '');
$dateTo = (string) ($_GET['to'] ?? '');
$status = ($_GET['status'] ?? '') === 'draft' ? 'draft' : 'published';
$where = [];
$params = [];
if ($search !== '') {
    $where[] = '(m.title LIKE ? OR m.original_name LIKE ? OR m.description LIKE ?)';
    $term = '%' . $search . '%';
    array_push($params, $term, $term, $term);
}
if ($categoryId > 0) { $where[] = 'm.category_id = ?'; $params[] = $categoryId; }
if (preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $dateFrom)) { $where[] = 'm.created_at >= ?'; $params[] = $dateFrom . ' 00:00:00'; }
if (preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $dateTo)) { $where[] = 'm.created_at <= ?'; $params[] = $dateTo . ' 23:59:59'; }
$where[] = 'm.status = ?';
$params[] = $status;
if ($status === 'draft' && $user['role'] !== 'admin') {
    $where[] = 'm.uploaded_by = ?';
    $params[] = $user['id'];
}
$sql = 'SELECT m.*, c.name AS category_name, u.name AS uploader_name FROM media_files m JOIN categories c ON c.id = m.category_id LEFT JOIN users u ON u.id = m.uploaded_by';
$sql .= ' WHERE ' . implode(' AND ', $where);
$sql .= ' ORDER BY m.created_at DESC LIMIT 100';
$statement = $pdo->prepare($sql);
$statement->execute($params);
$items = $statement->fetchAll();
$publishedCount = (int) $pdo->query("SELECT COUNT(*) FROM media_files WHERE status = 'published'")->fetchColumn();
if ($user['role'] === 'admin') {
    $draftCount = (int) $pdo->query("SELECT COUNT(*) FROM media_files WHERE status = 'draft'")->fetchColumn();
} else {
    $draftStatement = $pdo->prepare("SELECT COUNT(*) FROM media_files WHERE status = 'draft' AND uploaded_by = ?");
    $draftStatement->execute([$user['id']]);
    $draftCount = (int) $draftStatement->fetchColumn();
}
$pageTitle = 'คลังสื่อ';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading"><div><p class="eyebrow">MEDIA LIBRARY</p><h1>คลังสื่อ</h1><p class="muted">ค้นหา ดูตัวอย่าง และจัดการไฟล์ประชาสัมพันธ์</p></div><a class="button button-primary" href="<?= e(url('upload.php')) ?>">＋ อัปโหลดไฟล์</a></section>
<nav class="library-tabs" aria-label="สถานะสื่อ">
  <a class="library-tab <?= $status === 'published' ? 'active' : '' ?>" href="<?= e(url('media.php')) ?>" <?= $status === 'published' ? 'aria-current="page"' : '' ?>>เผยแพร่แล้ว <span><?= number_format($publishedCount) ?></span></a>
  <a class="library-tab <?= $status === 'draft' ? 'active' : '' ?>" href="<?= e(url('media.php?status=draft')) ?>" <?= $status === 'draft' ? 'aria-current="page"' : '' ?>>แบบร่าง <span><?= number_format($draftCount) ?></span></a>
</nav>
<form class="filter-panel" method="get"><?php if ($status === 'draft'): ?><input type="hidden" name="status" value="draft"><?php endif; ?><label class="search-field"><span aria-hidden="true">⌕</span><input type="search" name="q" value="<?= e($search) ?>" placeholder="ค้นหาชื่อไฟล์หรือรายละเอียด"></label><label>หมวดหมู่<select name="category"><option value="">ทุกหมวดหมู่</option><?php foreach ($categories as $category): ?><option value="<?= (int) $category['id'] ?>" <?= $categoryId === (int) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option><?php endforeach; ?></select></label><label>ตั้งแต่วันที่<input type="date" name="from" value="<?= e($dateFrom) ?>"></label><label>ถึงวันที่<input type="date" name="to" value="<?= e($dateTo) ?>"></label><button class="button button-secondary" type="submit">ค้นหา</button><?php if ($search || $categoryId || $dateFrom || $dateTo): ?><a class="button button-quiet" href="<?= e(url('media.php' . ($status === 'draft' ? '?status=draft' : ''))) ?>">ล้าง</a><?php endif; ?></form>

<form id="batchDownloadForm" method="post" action="<?= e(url('batch_download.php')) ?>">
<?= csrf_field() ?>
<div class="results-heading batch-control-bar">
  <div>
    <strong><?= number_format(count($items)) ?> รายการ</strong>
    <span>แสดงสูงสุด 100 รายการล่าสุด</span>
  </div>
  <?php if ($items): ?>
    <div class="batch-actions-wrap">
      <label class="batch-select-all-label">
        <input type="checkbox" id="selectAllCheckbox"> เลือกทั้งหมด
      </label>
      <button type="submit" id="batchDownloadBtn" class="button button-secondary button-small" disabled>
        📦 ดาวน์โหลดที่เลือกเป็น ZIP (<span id="selectedCountBadge">0</span>)
      </button>
    </div>
  <?php endif; ?>
</div>
</form>

<?php if (!$items): ?><div class="empty-state panel"><span>⌕</span><h3><?= $status === 'draft' ? 'ยังไม่มีสื่อแบบร่าง' : 'ไม่พบไฟล์ที่ตรงกับเงื่อนไข' ?></h3><p><?= $status === 'draft' ? 'สื่อที่บันทึกเป็นแบบร่างจะแสดงที่นี่' : 'ลองเปลี่ยนคำค้นหาหรือตัวกรอง' ?></p><?php if ($status === 'draft'): ?><a class="button button-secondary" href="<?= e(url('upload.php')) ?>">เพิ่มสื่อ</a><?php endif; ?></div><?php else: ?><section class="media-grid">
<?php foreach ($items as $item): $image = str_starts_with($item['mime_type'], 'image/'); $video = str_starts_with($item['mime_type'], 'video/'); ?>
<article class="media-card media-card-selectable">
  <div class="media-card-select">
    <input type="checkbox" name="ids[]" value="<?= (int) $item['id'] ?>" form="batchDownloadForm" class="batch-item-checkbox" aria-label="เลือกไฟล์ <?= e($item['title']) ?>">
  </div>
  <a class="media-preview <?= $image ? 'preview-image' : '' ?> <?= $video ? 'preview-video-card' : '' ?>" href="<?= e(url('preview.php?id=' . (int) $item['id'])) ?>" <?= $item['mime_type'] === 'application/pdf' ? 'target="_blank"' : '' ?>><?php if ($image): ?><img src="<?= e(url('preview.php?id=' . (int) $item['id'] . '&raw=1')) ?>" alt="<?= e($item['title']) ?>" loading="lazy"><?php elseif ($video): ?><video class="video-thumbnail-source" data-src="<?= e(url('preview.php?id=' . (int) $item['id'] . '&raw=1')) ?>" muted playsinline preload="none" aria-hidden="true"></video><span class="video-thumbnail-fallback">MP4<small>วิดีโอ</small></span><?php else: ?><span class="preview-type preview-pdf">PDF<small>เอกสาร PDF</small></span><?php endif; ?>  </a><div class="media-card-body"><div class="media-title-row"><h2><?= e($item['title']) ?></h2><span class="category-tag"><?= e($item['category_name']) ?></span></div><?php if ($status === 'draft'): ?><span class="draft-badge">แบบร่าง</span><?php endif; ?><p class="media-filename" title="<?= e($item['original_name']) ?>"><?= e($item['original_name']) ?></p><div class="media-meta"><span><?= e(number_format((int) $item['file_size'] / 1048576, 2)) ?> MB</span><span><?= e(date('d/m/Y', strtotime($item['created_at']))) ?></span></div><div class="media-actions"><?php if ($status === 'draft'): ?><form method="post" action="<?= e(url('publish.php')) ?>" class="publish-form"><?= csrf_field() ?><input type="hidden" name="type" value="media"><input type="hidden" name="id" value="<?= (int) $item['id'] ?>"><button class="button button-primary button-small" type="submit">เผยแพร่</button></form><?php endif; ?><a class="button button-quiet button-small" href="<?= e(url('download.php?id=' . (int) $item['id'])) ?>">ดาวน์โหลด</a><?php if (can_manage_media($item, $user)): ?><a class="button button-quiet button-small" href="<?= e(url('edit.php?id=' . (int) $item['id'])) ?>">แก้ไข</a><form method="post" action="<?= e(url('delete.php')) ?>" data-confirm="ลบไฟล์ <?= e($item['title']) ?> ใช่หรือไม่?"><?= csrf_field() ?><input type="hidden" name="id" value="<?= (int) $item['id'] ?>"><button class="button button-danger-quiet button-small" type="submit">ลบ</button></form><?php endif; ?></div></div></article>
<?php endforeach; ?></section><?php endif; ?>
<?php require __DIR__ . '/includes/footer.php'; ?>
