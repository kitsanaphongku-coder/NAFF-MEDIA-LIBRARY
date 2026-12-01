<?php
declare(strict_types=1);

const APP_NAME = 'NAFF Media Library';
const MAX_UPLOAD_BYTES = 52428800;
const UPLOAD_DIRECTORY = __DIR__ . '/../uploads';

function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('NAFF_DB_HOST') ?: '127.0.0.1';
    $name = getenv('NAFF_DB_NAME') ?: 'naff_media_library';
    $user = getenv('NAFF_DB_USER') ?: 'root';
    $pass = getenv('NAFF_DB_PASS') ?: '';
    $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name('naff_media_session');
    session_set_cookie_params([
        'httponly' => true,
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'samesite' => 'Lax',
        'path' => '/',
    ]);
    session_start();
}

function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function url(string $path = ''): string
{
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    return ($base === '' ? '' : $base) . '/' . ltrim($path, '/');
}

function redirect(string $path): never
{
    header('Location: ' . url($path));
    exit;
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf(): void
{
    if (empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
        http_response_code(413);
        exit('ไฟล์ที่อัปโหลดมีขนาดใหญ่เกินกว่าที่เซิร์ฟเวอร์กำหนด (จำกัดไม่เกิน 50 MB) กรุณาลองใหม่อีกครั้ง');
    }
    $token = $_POST['csrf_token'] ?? '';
    if (!is_string($token) || !hash_equals(csrf_token(), $token)) {
        http_response_code(400);
        exit('คำขอไม่ถูกต้องหรือหมดอายุ กรุณาลองใหม่');
    }
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function set_flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function get_flash(): ?array
{
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return is_array($flash) ? $flash : null;
}

function current_user(): ?array
{
    return isset($_SESSION['user']) && is_array($_SESSION['user']) ? $_SESSION['user'] : null;
}

function require_login(): array
{
    $sessionUser = current_user();
    if ($sessionUser === null) {
        redirect('login.php');
    }
    $statement = db()->prepare('SELECT id, name, email, role, is_active FROM users WHERE id = ?');
    $statement->execute([$sessionUser['id']]);
    $user = $statement->fetch();
    if (!$user || !(int) $user['is_active']) {
        $_SESSION = [];
        session_regenerate_id(true);
        redirect('login.php');
    }
    $_SESSION['user'] = $user;
    
    // อัปเดตเวลาใช้งานล่าสุด (Heartbeat สำหรับสถานะกำลังใช้งาน)
    static $lastSeenUpdated = false;
    if (!$lastSeenUpdated) {
        $lastSeenUpdated = true;
        try {
            $stmt = db()->prepare('UPDATE users SET last_seen = NOW() WHERE id = ?');
            $stmt->execute([$user['id']]);
        } catch (PDOException) {
            // ป้องกัน error หากยังไม่ได้เพิ่มคอลัมน์ last_seen
        }
    }

    return $user;
}

function require_admin(): array
{
    $user = require_login();
    if ($user['role'] !== 'admin') {
        http_response_code(403);
        exit('คุณไม่มีสิทธิ์เข้าถึงหน้านี้');
    }
    return $user;
}

function can_manage_media(array $media, array $user): bool
{
    return $user['role'] === 'admin' || (int) $media['uploaded_by'] === (int) $user['id'];
}

function can_view_media(array $media, array $user): bool
{
    return $media['status'] === 'published' || can_manage_media($media, $user);
}

function validate_media_upload(array $file): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        throw new RuntimeException('ข้อมูลไฟล์อัปโหลดไม่ถูกต้อง');
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException(match ($file['error']) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'ไฟล์มีขนาดใหญ่เกินกำหนด',
            UPLOAD_ERR_NO_FILE => 'กรุณาเลือกไฟล์',
            default => 'อัปโหลดไฟล์ไม่สำเร็จ',
        });
    }
    if (!is_uploaded_file($file['tmp_name']) || $file['size'] <= 0 || $file['size'] > MAX_UPLOAD_BYTES) {
        throw new RuntimeException('ไฟล์ต้องมีขนาดไม่เกิน 50 MB');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'application/pdf' => 'pdf',
        'video/mp4' => 'mp4',
    ];
    if (!is_string($mime) || !isset($allowed[$mime])) {
        throw new RuntimeException('รองรับเฉพาะ JPG, PNG, WEBP, PDF และ MP4');
    }
    if (str_starts_with($mime, 'image/')) {
        $image = @getimagesize($file['tmp_name']);
        if (!$image || ($image['mime'] ?? '') !== $mime) {
            throw new RuntimeException('ไฟล์รูปภาพไม่ถูกต้อง');
        }
    }

    return ['mime' => $mime, 'extension' => $allowed[$mime], 'size' => (int) $file['size']];
}

function store_media_upload(array $file, array $validated): string
{
    if (!is_dir(UPLOAD_DIRECTORY) && !mkdir(UPLOAD_DIRECTORY, 0750, true) && !is_dir(UPLOAD_DIRECTORY)) {
        throw new RuntimeException('ไม่สามารถเตรียมโฟลเดอร์จัดเก็บไฟล์ได้');
    }
    $storedName = bin2hex(random_bytes(24)) . '.' . $validated['extension'];
    if (!move_uploaded_file($file['tmp_name'], UPLOAD_DIRECTORY . '/' . $storedName)) {
        throw new RuntimeException('ไม่สามารถบันทึกไฟล์ได้');
    }
    return $storedName;
}

function media_file_path(string $storedName): string
{
    if (!preg_match('/\A[a-f0-9]{48}\.(jpg|png|webp|pdf|mp4)\z/', $storedName)) {
        throw new RuntimeException('ชื่อไฟล์ไม่ถูกต้อง');
    }
    return UPLOAD_DIRECTORY . '/' . $storedName;
}

function can_manage_document(array $doc, array $user): bool
{
    return $user['role'] === 'admin' || (int) $doc['uploaded_by'] === (int) $user['id'];
}

function can_view_document(array $doc, array $user): bool
{
    return $doc['status'] === 'published' || can_manage_document($doc, $user);
}

function validate_document_upload(array $file): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        throw new RuntimeException('ข้อมูลไฟล์อัปโหลดไม่ถูกต้อง');
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException(match ($file['error']) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'ไฟล์มีขนาดใหญ่เกินกำหนด',
            UPLOAD_ERR_NO_FILE => 'กรุณาเลือกไฟล์เอกสาร',
            default => 'อัปโหลดไฟล์ไม่สำเร็จ',
        });
    }
    if (!is_uploaded_file($file['tmp_name']) || $file['size'] <= 0 || $file['size'] > MAX_UPLOAD_BYTES) {
        throw new RuntimeException('ไฟล์ต้องมีขนาดไม่เกิน 50 MB');
    }

    $rawName = (string) ($file['name'] ?? '');
    $clientExt = strtolower(pathinfo($rawName, PATHINFO_EXTENSION));

    $allowedExts = [
        'pdf'  => ['application/pdf', 'application/x-pdf'],
        'doc'  => ['application/msword', 'application/octet-stream'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/octet-stream'],
        'xls'  => ['application/vnd.ms-excel', 'application/octet-stream'],
        'xlsx' => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/zip', 'application/octet-stream'],
        'ppt'  => ['application/vnd.ms-powerpoint', 'application/octet-stream'],
        'pptx' => ['application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/zip', 'application/octet-stream'],
        'txt'  => ['text/plain'],
        'csv'  => ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel'],
    ];

    if (!isset($allowedExts[$clientExt])) {
        throw new RuntimeException('รองรับเฉพาะไฟล์ PDF, Word (.doc, .docx), Excel (.xls, .xlsx), PowerPoint (.ppt, .pptx) และ Text (.txt, .csv)');
    }

    $standardMimes = [
        'pdf'  => 'application/pdf',
        'doc'  => 'application/msword',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'xls'  => 'application/vnd.ms-excel',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'ppt'  => 'application/vnd.ms-powerpoint',
        'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'txt'  => 'text/plain',
        'csv'  => 'text/csv',
    ];

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detectedMime = $finfo->file($file['tmp_name']) ?: '';

    return [
        'mime' => $standardMimes[$clientExt] ?? $detectedMime,
        'extension' => $clientExt,
        'size' => (int) $file['size'],
    ];
}

function store_document_upload(array $file, array $validated): string
{
    if (!is_dir(UPLOAD_DIRECTORY) && !mkdir(UPLOAD_DIRECTORY, 0750, true) && !is_dir(UPLOAD_DIRECTORY)) {
        throw new RuntimeException('ไม่สามารถเตรียมโฟลเดอร์จัดเก็บไฟล์ได้');
    }
    $storedName = 'doc_' . bin2hex(random_bytes(20)) . '.' . $validated['extension'];
    if (!move_uploaded_file($file['tmp_name'], UPLOAD_DIRECTORY . '/' . $storedName)) {
        throw new RuntimeException('ไม่สามารถบันทึกไฟล์ได้');
    }
    return $storedName;
}

function document_file_path(string $storedName): string
{
    if (!preg_match('/\A[a-zA-Z0-9_\-.]+\z/', $storedName)) {
        throw new RuntimeException('ชื่อไฟล์ไม่ถูกต้อง');
    }
    return UPLOAD_DIRECTORY . '/' . $storedName;
}
