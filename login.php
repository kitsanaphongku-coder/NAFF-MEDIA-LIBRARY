<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
if (current_user()) {
    redirect('dashboard.php');
}
$error = '';
try {
    $usersExist = (int) db()->query('SELECT COUNT(*) FROM users')->fetchColumn() > 0;
} catch (PDOException) {
    $usersExist = true;
    $error = 'เชื่อมต่อฐานข้อมูลไม่สำเร็จ กรุณาตรวจสอบการติดตั้งใน README.md';
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $usersExist && $error === '') {
    verify_csrf();
    $email = trim((string) ($_POST['email'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');
    $statement = db()->prepare('SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1');
    $statement->execute([$email]);
    $user = $statement->fetch();
    if ($user && password_verify($password, $user['password_hash'])) {
        if ((int) $user['is_active'] !== 1) {
            $error = 'บัญชีนี้ถูกปิดใช้งาน กรุณาติดต่อผู้ดูแลระบบ';
        } else {
            session_regenerate_id(true);
            unset($user['password_hash']);
            $_SESSION['user'] = $user;
            try {
                db()->prepare('UPDATE users SET last_seen = NOW() WHERE id = ?')->execute([$user['id']]);
            } catch (PDOException) {}
            redirect('dashboard.php');
        }
    } else {
        $error = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
    }
}
$pageTitle = 'เข้าสู่ระบบ';
require __DIR__ . '/includes/header.php';
?>
<main class="auth-shell">
  <section class="auth-panel">
    <img class="brand-logo brand-logo-auth" src="<?= e(url('images/Logo_NAFF%20A-03.png')) ?>" alt="โลโก้ NAFF">
    <p class="eyebrow">MEDIA LIBRARY</p>
    <h1>เข้าสู่ระบบ</h1>
    <p class="muted">จัดการสื่อประชาสัมพันธ์ของ NAFF ในที่เดียว</p>
    <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
    <?php if (!$usersExist): ?>
      <div class="alert alert-info">ยังไม่มีบัญชีผู้ดูแล <a href="<?= e(url('setup.php')) ?>">ตั้งค่าระบบครั้งแรก</a></div>
    <?php else: ?>
      <form method="post" class="form-stack">
        <?= csrf_field() ?>
        <label>อีเมล<input type="email" name="email" autocomplete="username" required autofocus></label>
        <label>รหัสผ่าน<input type="password" name="password" autocomplete="current-password" required></label>
        <button class="button button-primary button-wide" type="submit">เข้าสู่ระบบ <span aria-hidden="true">→</span></button>
      </form>
      <p class="muted">ลืมรหัสผ่าน? ติดต่อผู้ดูแลระบบให้ตั้งรหัสผ่านใหม่</p>
    <?php endif; ?>
  </section>
</main>
<?php require __DIR__ . '/includes/footer.php'; ?>
