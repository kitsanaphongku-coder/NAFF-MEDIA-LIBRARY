<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$categories = db()->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $title = trim((string) ($_POST['title'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));
    $categoryId = filter_var($_POST['category_id'] ?? '', FILTER_VALIDATE_INT);
    $statusValue = $_POST['status'] ?? 'published';
    $status = is_string($statusValue) ? $statusValue : '';
    if (!in_array($status, ['draft', 'published'], true)) {
        $error = 'สถานะไฟล์ไม่ถูกต้อง';
    } elseif ($title === '' || mb_strlen($title) > 180) {
        $error = 'กรุณาระบุชื่อสื่อ (ไม่เกิน 180 ตัวอักษร)';
    } elseif (!$categoryId) {
        $error = 'กรุณาเลือกหมวดหมู่';
    } else {
        $storedName = null;
        try {
            $validated = validate_media_upload($_FILES['media'] ?? []);
            $storedName = store_media_upload($_FILES['media'], $validated);
            $originalName = mb_substr(basename((string) $_FILES['media']['name']), 0, 255);
            $statement = db()->prepare('INSERT INTO media_files (category_id, uploaded_by, status, title, description, original_name, stored_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $statement->execute([$categoryId, $user['id'], $status, $title, $description ?: null, $originalName, $storedName, $validated['mime'], $validated['size']]);
            set_flash('success', $status === 'draft' ? 'บันทึกสื่อเป็นแบบร่างเรียบร้อยแล้ว' : 'อัปโหลดไฟล์เรียบร้อยแล้ว');
            redirect($status === 'draft' ? 'media.php?status=draft' : 'media.php');
        } catch (Throwable $exception) {
            if ($storedName !== null && is_file(UPLOAD_DIRECTORY . '/' . $storedName)) { unlink(UPLOAD_DIRECTORY . '/' . $storedName); }
            $error = $exception instanceof RuntimeException ? $exception->getMessage() : 'บันทึกข้อมูลไม่สำเร็จ กรุณาตรวจสอบหมวดหมู่และลองอีกครั้ง';
        }
    }
}
$pageTitle = 'อัปโหลดไฟล์';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading"><div><p class="eyebrow">ADD TO LIBRARY</p><h1>อัปโหลดสื่อ</h1><p class="muted">เพิ่มรูปภาพ เอกสาร หรือวิดีโอเข้าสู่คลัง</p></div></section>
<section class="panel form-panel form-panel-lg">
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <?php if (!$categories): ?><div class="alert alert-error">ยังไม่มีหมวดหมู่ กรุณาติดต่อผู้ดูแลระบบเพื่อเพิ่มหมวดหมู่</div><?php else: ?>
  <form method="post" enctype="multipart/form-data" class="form-stack">
    <?= csrf_field() ?><input type="hidden" name="MAX_FILE_SIZE" value="<?= MAX_UPLOAD_BYTES ?>">
    <div class="form-grid"><label>ชื่อสื่อ <span class="required-mark">*</span><input name="title" maxlength="180" value="<?= e($_POST['title'] ?? '') ?>" required></label><label>หมวดหมู่ <span class="required-mark">*</span><select name="category_id" required><option value="">เลือกหมวดหมู่</option><?php foreach ($categories as $category): ?><option value="<?= (int) $category['id'] ?>" <?= (string) ($_POST['category_id'] ?? '') === (string) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option><?php endforeach; ?></select></label></div>
    <label>รายละเอียด<textarea name="description" rows="4" maxlength="5000" placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"><?= e($_POST['description'] ?? '') ?></textarea></label>
    <label>ไฟล์สื่อ <span class="required-mark">*</span><input class="file-input" type="file" name="media" accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4" required><small class="field-hint">รองรับ JPG, PNG, WEBP, PDF, MP4 ขนาดไม่เกิน 50 MB</small></label>
    <div class="form-actions"><a class="button button-quiet" href="<?= e(url('media.php')) ?>">ยกเลิก</a><button class="button button-secondary" type="submit" name="status" value="draft">บันทึกแบบร่าง</button><button class="button button-primary" type="submit" name="status" value="published">อัปโหลดและเผยแพร่</button></div>
  </form><?php endif; ?>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
