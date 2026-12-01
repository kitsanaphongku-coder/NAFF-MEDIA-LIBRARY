<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
require_admin();
$pdo = db();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: 0;
    $name = trim((string) ($_POST['name'] ?? ''));
    $description = trim((string) ($_POST['description'] ?? ''));

    try {
        if ($action === 'save' && $name !== '' && mb_strlen($name) <= 100) {
            if ($id > 0) {
                $statement = $pdo->prepare('UPDATE document_categories SET name = ?, description = ? WHERE id = ?');
                $statement->execute([$name, $description !== '' ? $description : null, $id]);
                set_flash('success', 'แก้ไขหมวดหมู่เอกสารเรียบร้อยแล้ว');
            } else {
                $statement = $pdo->prepare('INSERT INTO document_categories (name, description) VALUES (?, ?)');
                $statement->execute([$name, $description !== '' ? $description : null]);
                set_flash('success', 'เพิ่มหมวดหมู่เอกสารเรียบร้อยแล้ว');
            }
            redirect('document_categories.php');
        } elseif ($action === 'delete' && $id > 0) {
            $statement = $pdo->prepare('DELETE FROM document_categories WHERE id = ?');
            $statement->execute([$id]);
            set_flash('success', 'ลบหมวดหมู่เอกสารเรียบร้อยแล้ว');
            redirect('document_categories.php');
        } else {
            $error = 'กรุณาระบุชื่อหมวดหมู่เอกสารไม่เกิน 100 ตัวอักษร';
        }
    } catch (PDOException $exception) {
        $error = $exception->getCode() === '23000'
            ? 'ชื่อหมวดหมู่นี้มีอยู่แล้ว หรือยังมีเอกสารใช้งานหมวดหมู่นี้อยู่'
            : 'บันทึกข้อมูลไม่สำเร็จ';
    }
}

$categories = $pdo->query(
    'SELECT c.*, COUNT(d.id) AS document_count
     FROM document_categories c
     LEFT JOIN documents d ON d.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name'
)->fetchAll();

$pageTitle = 'จัดการหมวดหมู่เอกสาร';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading">
  <div>
    <p class="eyebrow">DOCUMENT LIBRARY SETTINGS</p>
    <h1>จัดการหมวดหมู่เอกสาร</h1>
    <p class="muted">สร้างและปรับปรุงหมวดหมู่สำหรับจัดระเบียบเอกสาร โดยแยกจากหมวดหมู่สื่อ</p>
  </div>
</section>
<?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
<div class="management-grid">
  <section class="panel form-panel compact-panel">
    <div class="panel-heading"><div><h2>เพิ่มหมวดหมู่</h2><p>กำหนดชื่อและคำอธิบาย</p></div></div>
    <form method="post" class="form-stack">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="save">
      <label>ชื่อหมวดหมู่<input name="name" maxlength="100" required></label>
      <label>คำอธิบาย<textarea name="description" maxlength="255" rows="3"></textarea></label>
      <button class="button button-primary" type="submit">เพิ่มหมวดหมู่</button>
    </form>
  </section>
  <section class="panel table-panel">
    <div class="panel-heading"><div><h2>หมวดหมู่ทั้งหมด</h2><p><?= count($categories) ?> หมวดหมู่</p></div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>ชื่อหมวดหมู่</th><th>จำนวนเอกสาร</th><th>จัดการ</th></tr></thead>
        <tbody>
          <?php foreach ($categories as $category): ?>
            <tr>
              <td>
                <strong><?= e($category['name']) ?></strong>
                <?php if ($category['description']): ?><small class="table-subtext"><?= e($category['description']) ?></small><?php endif; ?>
              </td>
              <td><?= number_format((int) $category['document_count']) ?> ไฟล์</td>
              <td>
                <details class="row-actions">
                  <summary>แก้ไข</summary>
                  <form method="post" class="inline-edit-form">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="save">
                    <input type="hidden" name="id" value="<?= (int) $category['id'] ?>">
                    <label>ชื่อ<input name="name" maxlength="100" value="<?= e($category['name']) ?>" required></label>
                    <label>คำอธิบาย<input name="description" maxlength="255" value="<?= e($category['description']) ?>"></label>
                    <button class="button button-secondary button-small">บันทึก</button>
                  </form>
                  <form method="post" data-confirm="ลบหมวดหมู่ <?= e($category['name']) ?> ใช่หรือไม่? หากมีเอกสารใช้งานอยู่จะไม่สามารถลบได้.">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="delete">
                    <input type="hidden" name="id" value="<?= (int) $category['id'] ?>">
                    <button class="button button-danger-quiet button-small">ลบหมวดหมู่</button>
                  </form>
                </details>
              </td>
            </tr>
          <?php endforeach; ?>
          <?php if (!$categories): ?><tr><td colspan="3">ยังไม่มีหมวดหมู่เอกสาร</td></tr><?php endif; ?>
        </tbody>
      </table>
    </div>
  </section>
</div>
<?php require __DIR__ . '/includes/footer.php'; ?>
