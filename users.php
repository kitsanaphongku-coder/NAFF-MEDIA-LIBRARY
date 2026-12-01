<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$admin = require_admin();
$pdo = db();
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = (string) ($_POST['action'] ?? '');
    $id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: 0;
    try {
        if ($action === 'create') {
            $name = trim((string) ($_POST['name'] ?? ''));
            $email = trim((string) ($_POST['email'] ?? ''));
            $password = (string) ($_POST['password'] ?? '');
            $role = in_array($_POST['role'] ?? '', ['admin', 'staff'], true) ? $_POST['role'] : 'staff';
            if ($name === '' || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190 || mb_strlen($password) < 8) {
                $error = 'กรุณากรอกข้อมูลให้ถูกต้อง และกำหนดรหัสผ่านอย่างน้อย 8 ตัวอักษร';
            } else {
                $statement = $pdo->prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)');
                $statement->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
                set_flash('success', 'สร้างบัญชีผู้ใช้งานเรียบร้อยแล้ว');
                redirect('users.php');
            }
        } elseif ($action === 'save' && $id > 0) {
            $name = trim((string) ($_POST['name'] ?? ''));
            $email = trim((string) ($_POST['email'] ?? ''));
            $role = in_array($_POST['role'] ?? '', ['admin', 'staff'], true) ? $_POST['role'] : 'staff';
            $isActive = isset($_POST['is_active']) ? 1 : 0;
            $password = (string) ($_POST['password'] ?? '');
            if ($name === '' || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190 || ($password !== '' && mb_strlen($password) < 8)) {
                $error = 'ข้อมูลไม่ถูกต้อง รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร';
            } else {
                $find = $pdo->prepare('SELECT role, is_active FROM users WHERE id = ?');
                $find->execute([$id]);
                $old = $find->fetch();
                if (!$old) { $error = 'ไม่พบบัญชีผู้ใช้'; }
                elseif ((int) $id === (int) $admin['id'] && (!$isActive || $role !== 'admin')) { $error = 'ไม่สามารถปิดใช้งานหรือลดสิทธิ์บัญชีที่กำลังเข้าสู่ระบบ'; }
                elseif ($old['role'] === 'admin' && (int) $old['is_active'] === 1 && (!$isActive || $role !== 'admin') && (int) $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin' AND is_active = 1")->fetchColumn() <= 1) { $error = 'ระบบต้องมีผู้ดูแลที่เปิดใช้งานอย่างน้อยหนึ่งบัญชี'; }
                else {
                    if ($password !== '') {
                        $statement = $pdo->prepare('UPDATE users SET name = ?, email = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?');
                        $statement->execute([$name, $email, $role, $isActive, password_hash($password, PASSWORD_DEFAULT), $id]);
                    } else {
                        $statement = $pdo->prepare('UPDATE users SET name = ?, email = ?, role = ?, is_active = ? WHERE id = ?');
                        $statement->execute([$name, $email, $role, $isActive, $id]);
                    }
                    set_flash('success', 'บันทึกบัญชีผู้ใช้งานเรียบร้อยแล้ว');
                    redirect('users.php');
                }
            }
        } elseif ($action === 'delete' && $id > 0) {
            if ((int) $id === (int) $admin['id']) { $error = 'ไม่สามารถลบบัญชีที่กำลังเข้าสู่ระบบ'; }
            else {
                $find = $pdo->prepare('SELECT role, is_active FROM users WHERE id = ?');
                $find->execute([$id]);
                $target = $find->fetch();
                if ($target && $target['role'] === 'admin' && (int) $target['is_active'] === 1 && (int) $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'admin' AND is_active = 1")->fetchColumn() <= 1) {
                    $error = 'ระบบต้องมีผู้ดูแลที่เปิดใช้งานอย่างน้อยหนึ่งบัญชี';
                } else {
                    $statement = $pdo->prepare('DELETE FROM users WHERE id = ?');
                    $statement->execute([$id]);
                    set_flash('success', 'ลบบัญชีผู้ใช้งานเรียบร้อยแล้ว');
                    redirect('users.php');
                }
            }
        }
    } catch (PDOException $exception) {
        $error = $exception->getCode() === '23000' ? 'อีเมลนี้ถูกใช้งานแล้ว' : 'บันทึกบัญชีไม่สำเร็จ';
    }
}
// ตรวจสอบและเพิ่มคอลัมน์ last_seen อัตโนมัติหากยังไม่มี
try {
    $pdo->exec("ALTER TABLE users ADD COLUMN last_seen DATETIME NULL AFTER is_active");
} catch (PDOException) {}

$users = $pdo->query('SELECT id, name, email, role, is_active, last_seen, created_at FROM users ORDER BY role, name')->fetchAll();
$pageTitle = 'จัดการผู้ใช้งาน';
require __DIR__ . '/includes/header.php';
?>
<section class="page-heading"><div><p class="eyebrow">ACCESS CONTROL</p><h1>จัดการผู้ใช้งาน</h1><p class="muted">สร้างบัญชี กำหนดบทบาท และควบคุมสถานะการเข้าใช้</p></div></section>
<?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
<section class="panel form-panel compact-panel user-create-panel"><div class="panel-heading"><div><h2>เพิ่มบัญชีผู้ใช้งาน</h2><p>รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร</p></div></div><form method="post" class="user-create-form"><?= csrf_field() ?><input type="hidden" name="action" value="create"><label>ชื่อ<input name="name" maxlength="120" required></label><label>อีเมล<input type="email" name="email" maxlength="190" required></label><label>รหัสผ่าน<input type="password" name="password" minlength="8" autocomplete="new-password" required></label><label>บทบาท<select name="role"><option value="staff">เจ้าหน้าที่</option><option value="admin">ผู้ดูแลระบบ</option></select></label><button class="button button-primary" type="submit">สร้างบัญชี</button></form></section>
<section class="panel table-panel users-table-panel"><div class="panel-heading"><div><h2>บัญชีทั้งหมด</h2><p><?= count($users) ?> บัญชี</p></div></div><div class="table-wrap"><table><thead><tr><th>ผู้ใช้งาน</th><th>บทบาท</th><th>สถานะ</th><th>สร้างเมื่อ</th><th>จัดการ</th></tr></thead><tbody><?php foreach ($users as $item): 
    $isOnline = false;
    if ((int) $item['is_active'] === 1 && !empty($item['last_seen'])) {
        $lastSeenTime = strtotime($item['last_seen']);
        // ใช้งานล่าสุดภายใน 5 นาที
        if ((time() - $lastSeenTime) <= 300) {
            $isOnline = true;
        }
    }
?><tr><td><strong><?= e($item['name']) ?></strong><small class="table-subtext"><?= e($item['email']) ?></small></td><td><?= $item['role'] === 'admin' ? 'ผู้ดูแลระบบ' : 'เจ้าหน้าที่' ?></td><td><?php if ((int) $item['is_active'] === 0): ?><span class="status-pill status-inactive" title="บัญชีนี้ถูกระงับการเข้าสู่ระบบ">ปิดใช้งาน</span><?php elseif ($isOnline): ?><span class="status-pill status-active" title="ผู้ใช้กำลังล็อกอินอยู่ในระบบ">กำลังใช้งาน</span><?php else: ?><span class="status-pill status-offline" title="ผู้ใช้ออกจากระบบแล้วหรือไม่เคลื่อนไหว">ไม่ได้ใช้งาน</span><?php endif; ?></td><td><?= e(date('d/m/Y', strtotime($item['created_at']))) ?></td><td><details class="row-actions"><summary>แก้ไข</summary><form method="post" class="inline-edit-form"><?= csrf_field() ?><input type="hidden" name="action" value="save"><input type="hidden" name="id" value="<?= (int) $item['id'] ?>"><label>ชื่อ<input name="name" maxlength="120" value="<?= e($item['name']) ?>" required></label><label>อีเมล<input type="email" name="email" maxlength="190" value="<?= e($item['email']) ?>" required></label><label>บทบาท<select name="role"><option value="staff" <?= $item['role'] === 'staff' ? 'selected' : '' ?>>เจ้าหน้าที่</option><option value="admin" <?= $item['role'] === 'admin' ? 'selected' : '' ?>>ผู้ดูแลระบบ</option></select></label><label>รหัสผ่านใหม่<input type="password" name="password" minlength="8" autocomplete="new-password" placeholder="เว้นว่างหากไม่เปลี่ยน"></label><label class="checkbox-label"><input type="checkbox" name="is_active" value="1" <?= (int) $item['is_active'] ? 'checked' : '' ?>> เปิดสิทธิ์ใช้งานบัญชี (หากไม่ติ๊กจะปิดใช้งาน)</label><button class="button button-secondary button-small">บันทึก</button></form><?php if ((int) $item['id'] !== (int) $admin['id']): ?><form method="post" data-confirm="ลบบัญชี <?= e($item['name']) ?> ใช่หรือไม่? สื่อที่อัปโหลดจะยังคงอยู่."><?= csrf_field() ?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int) $item['id'] ?>"><button class="button button-danger-quiet button-small">ลบบัญชี</button></form><?php endif; ?></details></td></tr><?php endforeach; ?></tbody></table></div></section>
<?php require __DIR__ . '/includes/footer.php'; ?>
