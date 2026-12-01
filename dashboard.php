<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$pdo = db();

$totalFiles = (int) $pdo->query("SELECT COUNT(*) FROM media_files WHERE status = 'published'")->fetchColumn();
$totalDocuments = (int) $pdo->query("SELECT COUNT(*) FROM documents WHERE status = 'published'")->fetchColumn();
$totalCategories = (int) $pdo->query('SELECT COUNT(*) FROM categories')->fetchColumn();
$totalUsers = (int) $pdo->query('SELECT COUNT(*) FROM users WHERE is_active = 1')->fetchColumn();

$myMediaStmt = $pdo->prepare('SELECT COUNT(*) FROM media_files WHERE uploaded_by = ?');
$myMediaStmt->execute([$user['id']]);
$myMediaCount = (int) $myMediaStmt->fetchColumn();

$myDocsStmt = $pdo->prepare('SELECT COUNT(*) FROM documents WHERE uploaded_by = ?');
$myDocsStmt->execute([$user['id']]);
$myDocsCount = (int) $myDocsStmt->fetchColumn();

$myTotalUploads = $myMediaCount + $myDocsCount;

$latest = $pdo->query("SELECT m.*, c.name AS category_name, u.name AS uploader_name FROM media_files m JOIN categories c ON c.id = m.category_id LEFT JOIN users u ON u.id = m.uploaded_by WHERE m.status = 'published' ORDER BY m.created_at DESC LIMIT 5")->fetchAll();
$latestDocs = $pdo->query("SELECT d.*, u.name AS uploader_name, dc.name AS category_name FROM documents d JOIN document_categories dc ON dc.id = d.category_id LEFT JOIN users u ON u.id = d.uploaded_by WHERE d.status = 'published' ORDER BY d.created_at DESC LIMIT 5")->fetchAll();

$categoryStats = $pdo->query("SELECT c.id, c.name, COUNT(m.id) AS media_count FROM categories c LEFT JOIN media_files m ON m.category_id = c.id AND m.status = 'published' GROUP BY c.id, c.name ORDER BY media_count DESC, c.name ASC LIMIT 5")->fetchAll();
$topCategoryCount = $categoryStats ? max(array_map(static fn (array $category): int => (int) $category['media_count'], $categoryStats)) : 0;

$pageTitle = 'ภาพรวม';
require __DIR__ . '/includes/header.php';
?>
<section class="welcome-row">
  <div>
    <p class="eyebrow">คลังสื่อและเอกสารประชาสัมพันธ์</p>
    <h1>สวัสดี, <?= e($user['name']) ?></h1>
    <p class="muted">ภาพรวมไฟล์สื่อ เอกสาร และกิจกรรมล่าสุดในระบบ NAFF Media Library</p>
  </div>
  <div style="display: flex; gap: 10px; flex-wrap: wrap;">
    <a class="button button-primary" href="<?= e(url('upload.php')) ?>"><span aria-hidden="true">＋</span> อัปโหลดสื่อ</a>
    <a class="button button-secondary" href="<?= e(url('upload_document.php')) ?>"><span aria-hidden="true">⬆</span> อัปโหลดเอกสาร</a>
  </div>
</section>

<section class="stats-grid" aria-label="สถิติระบบ">
  <article class="stat-card">
    <span class="stat-icon stat-blue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9.5L13.5 3Z"/><path d="M13 3v7h7M8 14h8M8 17.5h8"/></svg></span>
    <div><span class="stat-label">ไฟล์สื่อทั้งหมด</span><strong><?= number_format($totalFiles) ?></strong><small>ไฟล์ในคลังสื่อ</small></div>
  </article>
  <article class="stat-card">
    <span class="stat-icon" style="background: #ffedd5; color: #ea580c;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg></span>
    <div><span class="stat-label">เอกสารทั้งหมด</span><strong><?= number_format($totalDocuments) ?></strong><small>ไฟล์ในคลังเอกสาร</small></div>
  </article>
  <article class="stat-card">
    <span class="stat-icon stat-violet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H10l2 2h7.5A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-11Z"/><path d="M3.5 10h17"/></svg></span>
    <div><span class="stat-label">หมวดหมู่</span><strong><?= number_format($totalCategories) ?></strong><small>กลุ่มจัดเก็บสื่อ</small></div>
  </article>
  <?php if ($user['role'] === 'admin'): ?>
    <article class="stat-card">
      <span class="stat-icon stat-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.8 20v-1.4A5.6 5.6 0 0 1 8.4 13h1.2a5.6 5.6 0 0 1 5.6 5.6V20H2.8Z"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.7M17 13.2a5.6 5.6 0 0 1 4.2 5.4V20h-3"/></svg></span>
      <div><span class="stat-label">ผู้ใช้งานที่เปิดใช้</span><strong><?= number_format($totalUsers) ?></strong><small>บัญชีที่ใช้งานได้</small></div>
    </article>
  <?php else: ?>
    <article class="stat-card">
      <span class="stat-icon stat-green"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg></span>
      <div><span class="stat-label">ไฟล์ที่ฉันอัปโหลด</span><strong><?= number_format($myTotalUploads) ?></strong><small>สื่อ <?= number_format($myMediaCount) ?> · เอกสาร <?= number_format($myDocsCount) ?></small></div>
    </article>
  <?php endif; ?>
</section>

<section class="dashboard-grid">
  <!-- Left column: Documents + Media files -->
  <div style="display: flex; flex-direction: column; gap: 20px;">

    <!-- Latest Documents Panel -->
    <div class="panel latest-panel">
      <div class="panel-heading">
        <div>
          <h2>เอกสารล่าสุด</h2>
          <p>ไฟล์เอกสาร Word, Excel, PowerPoint, PDF ที่เพิ่งเพิ่มเข้าสู่ระบบ</p>
        </div>
        <a class="text-link" href="<?= e(url('documents.php')) ?>">ดูคลังเอกสาร <span aria-hidden="true">→</span></a>
      </div>
      <?php if (!$latestDocs): ?>
        <div class="empty-state">
          <span>📄</span>
          <h3>ยังไม่มีเอกสารในคลัง</h3>
          <p>เริ่มต้นด้วยการอัปโหลดไฟล์เอกสารฉบับแรก</p>
          <a class="button button-secondary" href="<?= e(url('upload_document.php')) ?>">อัปโหลดเอกสาร</a>
        </div>
      <?php else: ?>
        <div class="recent-list">
          <?php foreach ($latestDocs as $doc):
              $docExt = strtolower($doc['extension']);
              $badge = match ($docExt) {
                  'pdf' => ['label' => 'PDF', 'image' => 'images/pdf-icon.svg'],
                  'doc', 'docx' => ['label' => 'WORD', 'image' => 'images/word-icon.svg'],
                  'xls', 'xlsx' => ['label' => 'EXCEL', 'image' => 'images/excel-icon.svg'],
                  'ppt', 'pptx' => ['label' => 'PPT', 'image' => 'images/powerpoint-icon.svg'],
                  'txt', 'csv' => ['label' => 'TEXT', 'image' => 'images/text-icon.svg'],
                  default => ['label' => 'FILE', 'image' => 'images/file-icon.svg'],
              };
          ?>
            <a class="recent-item" href="<?= e(url('preview_document.php?id=' . (int) $doc['id'])) ?>">
              <span class="file-type file-type-app">
                <img src="<?= e(url($badge['image'])) ?>" alt="<?= e($badge['label']) ?>">
              </span>
              <span class="recent-info">
                <strong><?= e($doc['title']) ?></strong>
                <small><?= e($doc['category_name']) ?> · <?= e($doc['original_name']) ?> · โดย <?= e($doc['uploader_name'] ?? 'ไม่ระบุ') ?></small>
              </span>
              <time><?= e(date('d/m/Y', strtotime($doc['created_at']))) ?></time>
            </a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>

    <!-- Latest Media Files Panel -->
    <div class="panel latest-panel">
      <div class="panel-heading">
        <div>
          <h2>สื่อล่าสุด</h2>
          <p>รูปภาพและวิดีโอที่เพิ่มเข้าสู่คลังสื่อล่าสุด</p>
        </div>
        <a class="text-link" href="<?= e(url('media.php')) ?>">ดูคลังสื่อ <span aria-hidden="true">→</span></a>
      </div>
      <?php if (!$latest): ?>
        <div class="empty-state">
          <span>▧</span>
          <h3>ยังไม่มีไฟล์ในคลังสื่อ</h3>
          <p>เริ่มต้นด้วยการอัปโหลดสื่อชิ้นแรก</p>
          <a class="button button-secondary" href="<?= e(url('upload.php')) ?>">อัปโหลดสื่อ</a>
        </div>
      <?php else: ?>
        <div class="recent-list">
          <?php foreach ($latest as $item): ?>
            <a class="recent-item" href="<?= e(url('preview.php?id=' . (int) $item['id'])) ?>">
              <?php if (str_starts_with($item['mime_type'], 'image/')): ?>
                <span class="file-type file-type-image">
                  <img src="<?= e(url('preview.php?id=' . (int) $item['id'] . '&raw=1')) ?>" alt="<?= e($item['title']) ?>" loading="lazy">
                </span>
              <?php elseif (str_starts_with($item['mime_type'], 'video/')): ?>
                <span class="file-type file-type-video video-thumbnail">
                  <video class="video-thumbnail-source" data-src="<?= e(url('preview.php?id=' . (int) $item['id'] . '&raw=1')) ?>" muted playsinline preload="none" aria-hidden="true"></video>
                  <span class="video-thumbnail-fallback">MP4</span>
                </span>
              <?php else: ?>
                <span class="file-type file-type-document">PDF</span>
              <?php endif; ?>
              <span class="recent-info">
                <strong><?= e($item['title']) ?></strong>
                <small><?= e($item['category_name']) ?> · โดย <?= e($item['uploader_name'] ?? 'ไม่ระบุ') ?></small>
              </span>
              <time><?= e(date('d/m/Y', strtotime($item['created_at']))) ?></time>
            </a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>

  </div>

  <!-- Right column: Categories -->
  <aside class="panel category-panel" style="height: fit-content;">
    <div class="panel-heading">
      <div>
        <h2>หมวดหมู่ยอดนิยม</h2>
        <p>จำนวนสื่อในแต่ละหมวด</p>
      </div>
    </div>
    <div class="category-list">
      <?php foreach ($categoryStats as $index => $category):
          $categoryPercent = $topCategoryCount > 0 ? (int) round(((int) $category['media_count'] / $topCategoryCount) * 100) : 0;
      ?>
        <div class="category-stat">
          <span class="category-number">0<?= $index + 1 ?></span>
          <div class="category-detail">
            <span class="category-name"><?= e($category['name']) ?></span>
            <span class="category-progress" role="progressbar" aria-label="สัดส่วนไฟล์ในหมวด <?= e($category['name']) ?>" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?= $categoryPercent ?>">
              <span style="width: <?= $categoryPercent ?>%"></span>
            </span>
          </div>
          <strong><?= number_format((int) $category['media_count']) ?></strong>
        </div>
      <?php endforeach; ?>
      <?php if (!$categoryStats): ?>
        <p class="muted">ยังไม่มีหมวดหมู่</p>
      <?php endif; ?>
    </div>
  </aside>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
