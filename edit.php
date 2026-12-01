<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT * FROM media_files WHERE id = ?');
$statement->execute([$id]);
$media = $statement->fetch();
if (!$media) { http_response_code(404); exit('ไม่พบไฟล์ที่ต้องการ'); }
if (!can_manage_media($media, $user)) { http_response_code(403); exit('คุณไม่มีสิทธิ์แก้ไขไฟล์นี้'); }
$categories = db()->query('SELECT id, name FROM categories ORDER BY name')->fetchAll();
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $title = trim((string) ($_POST['title'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));
    $categoryId = filter_var($_POST['category_id'] ?? '', FILTER_VALIDATE_INT);
    if ($title === '' || mb_strlen($title) > 180) {
        $error = 'กรุณาระบุชื่อสื่อ (ไม่เกิน 180 ตัวอักษร)';
    } elseif (!$categoryId) {
        $error = 'กรุณาเลือกหมวดหมู่';
    } else {
        $newStoredName = null;
        try {
            $file = $_FILES['media'] ?? null;
            if ($file && ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $validated = validate_media_upload($file);
                $newStoredName = store_media_upload($file, $validated);
                $originalName = mb_substr(basename((string) $file['name']), 0, 255);
                $update = db()->prepare('UPDATE media_files SET category_id = ?, title = ?, description = ?, original_name = ?, stored_name = ?, mime_type = ?, file_size = ? WHERE id = ?');
                $update->execute([$categoryId, $title, $description ?: null, $originalName, $newStoredName, $validated['mime'], $validated['size'], $id]);
                $oldPath = media_file_path($media['stored_name']);
                if (is_file($oldPath)) { unlink($oldPath); }
            } else {
                $update = db()->prepare('UPDATE media_files SET category_id = ?, title = ?, description = ? WHERE id = ?');
                $update->execute([$categoryId, $title, $description ?: null, $id]);
            }
            set_flash('success', 'บันทึกการแก้ไขเรียบร้อยแล้ว');
            redirect($media['status'] === 'draft' ? 'media.php?status=draft' : 'media.php');
        } catch (Throwable $exception) {
            if ($newStoredName !== null && is_file(UPLOAD_DIRECTORY . '/' . $newStoredName)) { unlink(UPLOAD_DIRECTORY . '/' . $newStoredName); }
            $error = $exception instanceof RuntimeException ? $exception->getMessage() : 'บันทึกการแก้ไขไม่สำเร็จ';
        }
    }
}
$pageTitle = 'แก้ไขสื่อ';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading"><div><p class="eyebrow">EDIT MEDIA</p><h1>แก้ไขข้อมูลสื่อ</h1><p class="muted">ปรับรายละเอียดหรือเปลี่ยนไฟล์ต้นฉบับ</p></div></section>
<section class="panel form-panel form-panel-lg">
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <div class="current-file"><span class="file-type file-type-document">ไฟล์</span><div><strong><?= e($media['original_name']) ?></strong><small><?= e(number_format((int) $media['file_size'] / 1048576, 2)) ?> MB · <?= e($media['mime_type']) ?></small></div></div>
  <form method="post" enctype="multipart/form-data" class="form-stack">
    <?= csrf_field() ?>
    <div class="form-grid"><label>ชื่อสื่อ <span class="required-mark">*</span><input name="title" maxlength="180" value="<?= e($_POST['title'] ?? $media['title']) ?>" required></label><label>หมวดหมู่ <span class="required-mark">*</span><select name="category_id" required><?php foreach ($categories as $category): ?><option value="<?= (int) $category['id'] ?>" <?= (string) ($_POST['category_id'] ?? $media['category_id']) === (string) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option><?php endforeach; ?></select></label></div>
    <label>รายละเอียด<textarea name="description" rows="4" maxlength="5000"><?= e($_POST['description'] ?? $media['description']) ?></textarea></label>
    <label>เปลี่ยนไฟล์ <input class="file-input" type="file" name="media" accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4"><small class="field-hint">เว้นว่างไว้หากไม่ต้องการเปลี่ยนไฟล์ รองรับไฟล์ไม่เกิน 50 MB</small></label>
    <div class="form-actions"><a class="button button-quiet" href="<?= e(url('media.php')) ?>">ยกเลิก</a><button class="button button-primary" type="submit">บันทึกการแก้ไข</button></div>
  </form>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
