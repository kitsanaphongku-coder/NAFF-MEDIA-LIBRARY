<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT * FROM documents WHERE id = ?');
$statement->execute([$id]);
$doc = $statement->fetch();

if (!$doc) {
    http_response_code(404);
    exit('ไม่พบเอกสารที่ต้องการ');
}

if (!can_manage_document($doc, $user)) {
    http_response_code(403);
    exit('คุณไม่มีสิทธิ์แก้ไขเอกสารนี้');
}

$documentCategories = db()->query('SELECT id, name FROM document_categories ORDER BY name')->fetchAll();
$documentCategoryIds = array_map('intval', array_column($documentCategories, 'id'));
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $title = trim((string) ($_POST['title'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));
    $categoryId = filter_var($_POST['category_id'] ?? '', FILTER_VALIDATE_INT);

    if ($title === '' || mb_strlen($title) > 180) {
        $error = 'กรุณาระบุชื่อเอกสาร (ไม่เกิน 180 ตัวอักษร)';
    } elseif (!$categoryId || !in_array($categoryId, $documentCategoryIds, true)) {
        $error = 'กรุณาเลือกหมวดหมู่เอกสารที่ถูกต้อง';
    } else {
        $newStoredName = null;
        try {
            $file = $_FILES['document'] ?? null;
            if ($file && ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $validated = validate_document_upload($file);
                $newStoredName = store_document_upload($file, $validated);
                $originalName = mb_substr(basename((string) $file['name']), 0, 255);

                $update = db()->prepare(
                    'UPDATE documents SET category_id = ?, title = ?, description = ?, original_name = ?, stored_name = ?, extension = ?, mime_type = ?, file_size = ? WHERE id = ?'
                );
                $update->execute([
                    $categoryId,
                    $title,
                    $description !== '' ? $description : null,
                    $originalName,
                    $newStoredName,
                    $validated['extension'],
                    $validated['mime'],
                    $validated['size'],
                    $id
                ]);

                $oldPath = document_file_path($doc['stored_name']);
                if (is_file($oldPath)) {
                    unlink($oldPath);
                }
            } else {
                $update = db()->prepare('UPDATE documents SET category_id = ?, title = ?, description = ? WHERE id = ?');
                $update->execute([$categoryId, $title, $description !== '' ? $description : null, $id]);
            }

            set_flash('success', 'บันทึกการแก้ไขเอกสารเรียบร้อยแล้ว');
            redirect($doc['status'] === 'draft' ? 'documents.php?status=draft' : 'documents.php');
        } catch (Throwable $exception) {
            if ($newStoredName !== null && is_file(UPLOAD_DIRECTORY . '/' . $newStoredName)) {
                unlink(UPLOAD_DIRECTORY . '/' . $newStoredName);
            }
            $error = $exception instanceof RuntimeException ? $exception->getMessage() : 'บันทึกการแก้ไขไม่สำเร็จ';
        }
    }
}

$pageTitle = 'แก้ไขเอกสาร';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading">
  <div>
    <p class="eyebrow">EDIT DOCUMENT</p>
    <h1>แก้ไขข้อมูลเอกสาร</h1>
    <p class="muted">ปรับเปลี่ยนชื่อ รายละเอียด หรืออัปโหลดไฟล์เอกสารใหม่มาแทนที่</p>
  </div>
</section>

<section class="panel form-panel form-panel-lg">
  <?php if ($error !== ''): ?>
    <div class="alert alert-error"><?= e($error) ?></div>
  <?php endif; ?>

  <form method="post" enctype="multipart/form-data" class="form-stack">
    <?= csrf_field() ?>
    <input type="hidden" name="MAX_FILE_SIZE" value="<?= MAX_UPLOAD_BYTES ?>">

    <label>
      ชื่อเอกสาร <span class="required-mark">*</span>
      <input name="title" maxlength="180" value="<?= e($_POST['title'] ?? $doc['title']) ?>" required>
    </label>

    <label>
      รายละเอียด
      <textarea name="description" rows="4" maxlength="5000"><?= e($_POST['description'] ?? $doc['description'] ?? '') ?></textarea>
    </label>

    <label>
      หมวดหมู่เอกสาร <span class="required-mark">*</span>
      <select name="category_id" required>
        <option value="">เลือกหมวดหมู่เอกสาร</option>
        <?php $selectedCategoryId = $_POST['category_id'] ?? $doc['category_id']; ?>
        <?php foreach ($documentCategories as $category): ?>
          <option value="<?= (int) $category['id'] ?>" <?= (string) $selectedCategoryId === (string) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </label>

    <label>
      เปลี่ยนไฟล์เอกสาร (ถ้าต้องการเปลี่ยน)
      <input class="file-input" type="file" name="document" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv">
      <small class="field-hint">
        ไฟล์ปัจจุบัน: <strong><?= e($doc['original_name']) ?></strong> (<?= e(number_format((int) $doc['file_size'] / 1024, 1)) ?> KB) · หากไม่ต้องการเปลี่ยนให้เว้นว่างไว้
      </small>
    </label>

    <div class="form-actions">
      <a class="button button-quiet" href="<?= e(url('documents.php')) ?>">ยกเลิก</a>
      <button class="button button-primary" type="submit">บันทึกการเปลี่ยนแปลง</button>
    </div>
  </form>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>

