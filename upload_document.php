<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$error = '';
$documentCategories = db()->query('SELECT id, name FROM document_categories ORDER BY name')->fetchAll();
$documentCategoryIds = array_map('intval', array_column($documentCategories, 'id'));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $title = trim((string) ($_POST['title'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));
    $categoryId = filter_var($_POST['category_id'] ?? '', FILTER_VALIDATE_INT);
    $statusValue = $_POST['status'] ?? 'published';
    $status = is_string($statusValue) ? $statusValue : '';

    if (!in_array($status, ['draft', 'published'], true)) {
        $error = 'สถานะเอกสารไม่ถูกต้อง';
    } elseif ($title === '' || mb_strlen($title) > 180) {
        $error = 'กรุณาระบุชื่อเอกสาร (ไม่เกิน 180 ตัวอักษร)';
    } elseif (!$categoryId || !in_array($categoryId, $documentCategoryIds, true)) {
        $error = 'กรุณาเลือกหมวดหมู่เอกสารที่ถูกต้อง';
    } else {
        $storedName = null;
        try {
            $validated = validate_document_upload($_FILES['document'] ?? []);
            $storedName = store_document_upload($_FILES['document'], $validated);
            $originalName = mb_substr(basename((string) $_FILES['document']['name']), 0, 255);

            $statement = db()->prepare(
                'INSERT INTO documents (uploaded_by, category_id, status, title, description, original_name, stored_name, extension, mime_type, file_size) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $statement->execute([
                $user['id'],
                $categoryId,
                $status,
                $title,
                $description !== '' ? $description : null,
                $originalName,
                $storedName,
                $validated['extension'],
                $validated['mime'],
                $validated['size'],
            ]);

            set_flash('success', $status === 'draft' ? 'บันทึกเอกสารเป็นแบบร่างเรียบร้อยแล้ว' : 'อัปโหลดเอกสารเรียบร้อยแล้ว');
            redirect($status === 'draft' ? 'documents.php?status=draft' : 'documents.php');
        } catch (Throwable $exception) {
            if ($storedName !== null && is_file(UPLOAD_DIRECTORY . '/' . $storedName)) {
                unlink(UPLOAD_DIRECTORY . '/' . $storedName);
            }
            $error = $exception instanceof RuntimeException ? $exception->getMessage() : 'บันทึกเอกสารไม่สำเร็จ กรุณาลองใหม่อีกครั้ง';
        }
    }
}

$pageTitle = 'อัปโหลดเอกสาร';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading">
  <div>
    <p class="eyebrow">DOCUMENT MANAGEMENT</p>
    <h1>อัปโหลดเอกสาร</h1>
    <p class="muted">เพิ่มไฟล์เอกสาร Word, Excel, PowerPoint, PDF หรือ Text เข้าสู่คลังเอกสาร</p>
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
      <input name="title" maxlength="180" value="<?= e($_POST['title'] ?? '') ?>" placeholder="เช่น สัญญาจ้างงาน, คู่มือปฏิบัติการ, รายงานประจำเดือน" required autofocus>
    </label>

    <label>
      รายละเอียด
      <textarea name="description" rows="4" maxlength="5000" placeholder="รายละเอียดหรือหมายเหตุเพิ่มเติม (ถ้ามี)"><?= e($_POST['description'] ?? '') ?></textarea>
    </label>

    <label>
      หมวดหมู่เอกสาร <span class="required-mark">*</span>
      <select name="category_id" required>
        <option value="">เลือกหมวดหมู่เอกสาร</option>
        <?php foreach ($documentCategories as $category): ?>
          <option value="<?= (int) $category['id'] ?>" <?= (string) ($_POST['category_id'] ?? '') === (string) $category['id'] ? 'selected' : '' ?>><?= e($category['name']) ?></option>
        <?php endforeach; ?>
      </select>
    </label>

    <label>
      ไฟล์เอกสาร <span class="required-mark">*</span>
      <input class="file-input" type="file" name="document" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" required>
      <small class="field-hint">รองรับไฟล์ PDF, Word (.doc, .docx), Excel (.xls, .xlsx), PowerPoint (.ppt, .pptx) และ Text (.txt, .csv) ขนาดไม่เกิน 50 MB</small>
    </label>

    <div class="form-actions">
      <a class="button button-quiet" href="<?= e(url('documents.php')) ?>">ยกเลิก</a>
      <button class="button button-secondary" type="submit" name="status" value="draft">บันทึกแบบร่าง</button>
      <button class="button button-primary" type="submit" name="status" value="published">อัปโหลดและเผยแพร่</button>
    </div>
  </form>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>

