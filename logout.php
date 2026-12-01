<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}
verify_csrf();
if (!empty($_SESSION['user']['id'])) {
    try {
        db()->prepare('UPDATE users SET last_seen = NULL WHERE id = ?')->execute([(int) $_SESSION['user']['id']]);
    } catch (PDOException) {}
}
$_SESSION = [];
session_regenerate_id(true);
set_flash('success', 'ออกจากระบบเรียบร้อยแล้ว');
redirect('login.php');
