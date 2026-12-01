<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$error = '';
try {
    $hasUsers = (int) db()->query('SELECT COUNT(*) FROM users')->fetchColumn() > 0;
} catch (PDOException) {
    http_response_code(503);
    exit('เชื่อมต่อฐานข้อมูลไม่ได้ กรุณานำเข้า database.sql และตรวจสอบการตั้งค่า');
}
if ($hasUsers) {
    http_response_code(404);
    exit('ระบบได้รับการตั้งค่าแล้ว');
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = trim((string) ($_POST['email'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');
    if ($name === '' || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) {
        $error = 'กรุณากรอกชื่อและอีเมลให้ถูกต้อง';
    } elseif (mb_strlen($password) < 8) {
        $error = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร';
    } else {
        $statement = db()->prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')");
        try {
            $statement->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
            set_flash('success', 'สร้างบัญชีผู้ดูแลระบบแล้ว กรุณาเข้าสู่ระบบ');
            redirect('login.php');
        } catch (PDOException) {
            $error = 'สร้างบัญชีไม่สำเร็จ กรุณาตรวจสอบอีเมลและลองอีกครั้ง';
        }
    }
}
$pageTitle = 'ตั้งค่าครั้งแรก';
require __DIR__ . '/includes/header.php';
?>
<main class="auth-shell">
  <section class="auth-panel">
    <img class="brand-logo brand-logo-auth" src="<?= e(url('images/Logo_NAFF%20A-03.png')) ?>" alt="โลโก้ NAFF">
    <p class="eyebrow">FIRST-TIME SETUP</p>
    <h1>สร้างผู้ดูแลระบบ</h1>
    <p class="muted">หน้านี้ใช้ได้เฉพาะก่อนสร้างบัญชีแรกเท่านั้น</p>
    <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
    <form method="post" class="form-stack">
      <?= csrf_field() ?>
      <label>ชื่อผู้ดูแล<input name="name" maxlength="120" required></label>
      <label>อีเมล<input type="email" name="email" maxlength="190" required></label>
      <label>รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)<input type="password" name="password" minlength="8" autocomplete="new-password" required></label>
      <button class="button button-primary button-wide" type="submit">สร้างบัญชีผู้ดูแล</button>
    </form>
  </section>
</main>
<?php require __DIR__ . '/includes/footer.php'; ?>
