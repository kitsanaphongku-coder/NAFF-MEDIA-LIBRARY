<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$pdo = db();

$search = trim((string) ($_GET['q'] ?? ''));
$extFilter = strtolower(trim((string) ($_GET['ext'] ?? '')));
$categoryFilter = filter_input(INPUT_GET, 'category_id', FILTER_VALIDATE_INT) ?: 0;
$dateFrom = (string) ($_GET['from'] ?? '');
$dateTo = (string) ($_GET['to'] ?? '');
$status = ($_GET['status'] ?? '') === 'draft' ? 'draft' : 'published';
$documentCategories = $pdo->query('SELECT id, name FROM document_categories ORDER BY name')->fetchAll();

$where = [];
$params = [];

if ($search !== '') {
    $where[] = '(d.title LIKE ? OR d.original_name LIKE ? OR d.description LIKE ?)';
    $term = '%' . $search . '%';
    array_push($params, $term, $term, $term);
}

if ($extFilter !== '') {
    if ($extFilter === 'word') {
        $where[] = "d.extension IN ('doc', 'docx')";
    } elseif ($extFilter === 'excel') {
        $where[] = "d.extension IN ('xls', 'xlsx')";
    } elseif ($extFilter === 'ppt') {
        $where[] = "d.extension IN ('ppt', 'pptx')";
    } elseif ($extFilter === 'pdf') {
        $where[] = "d.extension = 'pdf'";
    } elseif ($extFilter === 'text') {
        $where[] = "d.extension IN ('txt', 'csv')";
    }
}

if ($categoryFilter > 0) {
    $where[] = 'd.category_id = ?';
    $params[] = $categoryFilter;
}

if (preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $dateFrom)) {
    $where[] = 'd.created_at >= ?';
    $params[] = $dateFrom . ' 00:00:00';
}
if (preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $dateTo)) {
    $where[] = 'd.created_at <= ?';
    $params[] = $dateTo . ' 23:59:59';
}

$where[] = 'd.status = ?';
$params[] = $status;
if ($status === 'draft' && $user['role'] !== 'admin') {
    $where[] = 'd.uploaded_by = ?';
    $params[] = $user['id'];
}

$sql = 'SELECT d.*, u.name AS uploader_name, dc.name AS category_name FROM documents d LEFT JOIN users u ON u.id = d.uploaded_by JOIN document_categories dc ON dc.id = d.category_id';
$sql .= ' WHERE ' . implode(' AND ', $where);
$sql .= ' ORDER BY d.created_at DESC LIMIT 100';

$statement = $pdo->prepare($sql);
$statement->execute($params);
$items = $statement->fetchAll();
$publishedCount = (int) $pdo->query("SELECT COUNT(*) FROM documents WHERE status = 'published'")->fetchColumn();
if ($user['role'] === 'admin') {
    $draftCount = (int) $pdo->query("SELECT COUNT(*) FROM documents WHERE status = 'draft'")->fetchColumn();
} else {
    $draftStatement = $pdo->prepare("SELECT COUNT(*) FROM documents WHERE status = 'draft' AND uploaded_by = ?");
    $draftStatement->execute([$user['id']]);
    $draftCount = (int) $draftStatement->fetchColumn();
}

$pageTitle = 'คลังเอกสาร';
require __DIR__ . '/includes/header.php';

function document_badge_info(string $ext): array
{
    $ext = strtolower($ext);
    return match ($ext) {
        'pdf' => ['label' => 'PDF', 'image' => 'images/pdf-icon.svg'],
        'doc', 'docx' => ['label' => 'WORD', 'image' => 'images/word-icon.svg'],
        'xls', 'xlsx' => ['label' => 'EXCEL', 'image' => 'images/excel-icon.svg'],
        'ppt', 'pptx' => ['label' => 'PPT', 'image' => 'images/powerpoint-icon.svg'],
        'txt', 'csv' => ['label' => 'TEXT', 'image' => 'images/text-icon.svg'],
        default => ['label' => 'FILE', 'image' => 'images/file-icon.svg'],
    };
}
?>
<section class="page-heading">
  <div>
    <p class="eyebrow">DOCUMENT REPOSITORY</p>
    <h1>คลังเอกสาร</h1>
    <p class="muted">ค้นหา ดาวน์โหลด และจัดการไฟล์เอกสารในระบบ</p>
  </div>
  <a class="button button-primary" href="<?= e(url('upload_document.php')) ?>">＋ อัปโหลดเอกสาร</a>
</section>

<nav class="library-tabs" aria-label="สถานะเอกสาร">
  <a class="library-tab <?= $status === 'published' ? 'active' : '' ?>" href="<?= e(url('documents.php')) ?>" <?= $status === 'published' ? 'aria-current="page"' : '' ?>>เผยแพร่แล้ว <span><?= number_format($publishedCount) ?></span></a>
  <a class="library-tab <?= $status === 'draft' ? 'active' : '' ?>" href="<?= e(url('documents.php?status=draft')) ?>" <?= $status === 'draft' ? 'aria-current="page"' : '' ?>>แบบร่าง <span><?= number_format($draftCount) ?></span></a>
</nav>
<form class="filter-panel" method="get">
  <?php if ($status === 'draft'): ?><input type="hidden" name="status" value="draft"><?php endif; ?>
  <label class="search-field">
    <span aria-hidden="true">⌕</span>
    <input type="search" name="q" value="<?= e($search) ?>" placeholder="ค้นหาชื่อเอกสาร, ชื่อไฟล์ หรือรายละเอียด">
  </label>
  <label>
    ประเภทเอกสาร
    <select name="ext">
      <option value="">ทุกประเภท</option>
      <option value="pdf" <?= $extFilter === 'pdf' ? 'selected' : '' ?>>PDF (.pdf)</option>
      <option value="word" <?= $extFilter === 'word' ? 'selected' : '' ?>>Word (.doc, .docx)</option>
      <option value="excel" <?= $extFilter === 'excel' ? 'selected' : '' ?>>Excel (.xls, .xlsx)</option>
      <option value="ppt" <?= $extFilter === 'ppt' ? 'selected' : '' ?>>PowerPoint (.ppt, .pptx)</option>
      <option value="text" <?= $extFilter === 'text' ? 'selected' : '' ?>>Text / CSV (.txt, .csv)</option>
    </select>
  </label>
  <label>
    หมวดหมู่เอกสาร
    <select name="category_id">
      <option value="">ทุกหมวดหมู่</option>
      <?php foreach ($documentCategories as $category): ?>
        <option value="<?= (int) $category['id'] ?>" <?= $categoryFilter === (int) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option>
      <?php endforeach; ?>
    </select>
  </label>
  <label>
    ตั้งแต่วันที่
    <input type="date" name="from" value="<?= e($dateFrom) ?>">
  </label>
  <label>
    ถึงวันที่
    <input type="date" name="to" value="<?= e($dateTo) ?>">
  </label>
  <button class="button button-secondary" type="submit">ค้นหา</button>
  <?php if ($search || $extFilter || $categoryFilter || $dateFrom || $dateTo): ?>
    <a class="button button-quiet" href="<?= e(url('documents.php' . ($status === 'draft' ? '?status=draft' : ''))) ?>">ล้าง</a>
  <?php endif; ?>
</form>

<form id="batchDownloadForm" method="post" action="<?= e(url('batch_download_documents.php')) ?>">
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
        📦 ดาวน์โหลดเอกสารที่เลือกเป็น ZIP (<span id="selectedCountBadge">0</span>)
      </button>
    </div>
  <?php endif; ?>
</div>
</form>

<?php if (!$items): ?>
  <div class="empty-state panel">
    <span>📄</span>
    <h3><?= $status === 'draft' ? 'ยังไม่มีเอกสารแบบร่าง' : 'ไม่พบไฟล์เอกสาร' ?></h3>
    <p><?= $status === 'draft' ? 'เอกสารที่บันทึกเป็นแบบร่างจะแสดงที่นี่' : 'ยังไม่มีเอกสารที่ตรงกับเงื่อนไข หรือยังไม่ได้อัปโหลดเอกสารเข้าระบบ' ?></p>
    <a class="button button-secondary" href="<?= e(url('upload_document.php')) ?>"><?= $status === 'draft' ? 'เพิ่มเอกสาร' : 'อัปโหลดเอกสารชิ้นแรก' ?></a>
  </div>
<?php else: ?>
  <div class="panel" style="overflow-x: auto;">
    <table class="data-table" style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
      <thead>
        <tr style="border-bottom: 2px solid var(--border-color, #e7eaf1); color: var(--muted, #69748b); font-size: 11px; text-transform: uppercase;">
          <th style="padding: 14px 14px; width: 40px; text-align: center;">#</th>
          <th style="padding: 14px 14px; width: 50px;">ประเภท</th>
          <th style="padding: 14px 18px;">ชื่อเอกสาร</th>
          <th style="padding: 14px 18px;">หมวดหมู่</th>
          <th style="padding: 14px 18px;">ชื่อไฟล์ต้นฉบับ</th>
          <th style="padding: 14px 18px; width: 100px;">ขนาด</th>
          <th style="padding: 14px 18px; width: 130px;">ผู้อัปโหลด</th>
          <th style="padding: 14px 18px; width: 110px;">วันที่อัปโหลด</th>
          <th style="padding: 14px 18px; width: 230px; text-align: right;">จัดการ</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($items as $item):
            $badge = document_badge_info($item['extension']);
            $sizeKb = (int) $item['file_size'] / 1024;
            $sizeFormatted = $sizeKb >= 1024
                ? number_format($sizeKb / 1024, 2) . ' MB'
                : number_format($sizeKb, 1) . ' KB';
            $previewUrl = url('preview_document.php?id=' . (int) $item['id']);
        ?>
          <tr style="border-bottom: 1px solid var(--border-color, #f0f1f5); transition: background .15s;">
            <td style="padding: 14px 14px; text-align: center;">
              <input type="checkbox" name="ids[]" value="<?= (int) $item['id'] ?>" form="batchDownloadForm" class="batch-item-checkbox" aria-label="เลือกเอกสาร <?= e($item['title']) ?>">
            </td>
            <td style="padding: 14px 14px;">
              <a href="<?= e($previewUrl) ?>" title="ดูตัวอย่าง <?= e($item['title']) ?>">
                <img class="document-type-icon" src="<?= e(url($badge['image'])) ?>" alt="<?= e($badge['label']) ?>">
              </a>
            </td>
            <td style="padding: 14px 18px;">
              <a href="<?= e($previewUrl) ?>" style="color: var(--ink); text-decoration: none;" onmouseover="this.style.color='#766fe0'" onmouseout="this.style.color='var(--ink)'">
                <strong style="display: block; font-size: 14px;"><?= e($item['title']) ?></strong>
              </a>
              <?php if ($status === 'draft'): ?><span class="draft-badge">แบบร่าง</span><?php endif; ?>
              <?php if (!empty($item['description'])): ?>
                <small style="color: var(--muted); display: block; margin-top: 2px; font-size: 12px;"><?= e($item['description']) ?></small>
              <?php endif; ?>
            </td>
            <td style="padding: 14px 18px; color: var(--ink-secondary, #4a5570); font-size: 12px;"><?= e($item['category_name']) ?></td>
            <td style="padding: 14px 18px; color: var(--ink-secondary, #4a5570);">
              <span title="<?= e($item['original_name']) ?>"><?= e($item['original_name']) ?></span>
            </td>
            <td style="padding: 14px 18px; color: var(--muted); font-size: 12px;">
              <?= e($sizeFormatted) ?>
            </td>
            <td style="padding: 14px 18px; color: var(--ink-secondary, #4a5570); font-size: 12px;">
              <?= e($item['uploader_name'] ?? 'ไม่ระบุ') ?>
            </td>
            <td style="padding: 14px 18px; color: var(--muted); font-size: 12px;">
              <?= e(date('d/m/Y', strtotime($item['created_at']))) ?>
            </td>
            <td style="padding: 14px 18px; text-align: right; white-space: nowrap;">
              <?php if ($status === 'draft'): ?>
                <form method="post" action="<?= e(url('publish.php')) ?>" class="publish-form">
                  <?= csrf_field() ?>
                  <input type="hidden" name="type" value="document">
                  <input type="hidden" name="id" value="<?= (int) $item['id'] ?>">
                  <button class="button button-primary button-small" type="submit">เผยแพร่</button>
                </form>
              <?php endif; ?>
              <a class="button button-secondary button-small" href="<?= e($previewUrl) ?>" title="ดูตัวอย่างเอกสาร">
                👁 ดูตัวอย่าง
              </a>
              <a class="button button-quiet button-small" href="<?= e(url('download_document.php?id=' . (int) $item['id'])) ?>" title="ดาวน์โหลดไฟล์">
                ดาวน์โหลด
              </a>
              <?php if (can_manage_document($item, $user)): ?>
                <a class="button button-quiet button-small" href="<?= e(url('edit_document.php?id=' . (int) $item['id'])) ?>" title="แก้ไขข้อมูล">
                  แก้ไข
                </a>
                <form method="post" action="<?= e(url('delete_document.php')) ?>" data-confirm="ต้องการลบเอกสาร <?= e($item['title']) ?> ใช่หรือไม่?" style="display: inline-block; margin: 0;">
                  <?= csrf_field() ?>
                  <input type="hidden" name="id" value="<?= (int) $item['id'] ?>">
                  <button class="button button-danger-quiet button-small" type="submit" title="ลบเอกสาร">ลบ</button>
                </form>
              <?php endif; ?>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
<?php endif; ?>

<?php require __DIR__ . '/includes/footer.php'; ?>

