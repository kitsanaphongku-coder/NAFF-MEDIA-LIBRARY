<?php
$pageTitle = $pageTitle ?? 'คลังสื่อ';
$viewer = current_user();
$flash = get_flash();
$activePage = basename($_SERVER['SCRIPT_NAME'] ?? '');
$contentPage = $viewer && !in_array($activePage, ['dashboard.php', 'media.php'], true);
?>
<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101d3c">
  <title><?= e($pageTitle) ?> | <?= e(APP_NAME) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="<?= e(url('assets/css/style.css?v=' . filemtime(__DIR__ . '/../assets/css/style.css'))) ?>" rel="stylesheet">
  <script>
    (function() {
      const savedTheme = localStorage.getItem('naff_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      }
    })();
  </script>
</head>
<body class="<?= $contentPage ? 'content-page' : '' ?>">
<?php if ($viewer): ?>
<div class="app-shell">
  <aside class="sidebar" id="sidebar">
    <a class="brand" href="<?= e(url('dashboard.php')) ?>"><img class="brand-logo brand-logo-sidebar" src="<?= e(url('images/Logo_NAFF%20A-03.png')) ?>" alt="NAFF"><span><strong>NAFF</strong><small>MEDIA LIBRARY</small></span></a>
    <div class="sidebar-label">เมนูหลัก</div>
    <nav class="side-nav" aria-label="เมนูหลัก">
      <a class="nav-link <?= $activePage === 'dashboard.php' ? 'active' : '' ?>" href="<?= e(url('dashboard.php')) ?>"><span class="nav-icon">▦</span>ภาพรวม</a>
      <a class="nav-link <?= $activePage === 'media.php' ? 'active' : '' ?>" href="<?= e(url('media.php')) ?>"><span class="nav-icon">▧</span>คลังสื่อ</a>
      <a class="nav-link <?= $activePage === 'upload.php' ? 'active' : '' ?>" href="<?= e(url('upload.php')) ?>"><span class="nav-icon">＋</span>อัปโหลดสื่อ</a>
      <a class="nav-link <?= in_array($activePage, ['documents.php', 'edit_document.php'], true) ? 'active' : '' ?>" href="<?= e(url('documents.php')) ?>"><span class="nav-icon">📄</span>คลังเอกสาร</a>
      <a class="nav-link <?= $activePage === 'upload_document.php' ? 'active' : '' ?>" href="<?= e(url('upload_document.php')) ?>"><span class="nav-icon">⬆</span>อัปโหลดเอกสาร</a>
      <?php if ($viewer['role'] === 'admin'): ?>
        <div class="sidebar-label sidebar-label-spaced">ตั้งค่าระบบ</div>
        <a class="nav-link <?= $activePage === 'categories.php' ? 'active' : '' ?>" href="<?= e(url('categories.php')) ?>"><span class="nav-icon">◇</span>หมวดหมู่สื่อ</a>
        <a class="nav-link <?= $activePage === 'document_categories.php' ? 'active' : '' ?>" href="<?= e(url('document_categories.php')) ?>"><span class="nav-icon">◇</span>หมวดหมู่เอกสาร</a>
        <a class="nav-link <?= $activePage === 'users.php' ? 'active' : '' ?>" href="<?= e(url('users.php')) ?>"><span class="nav-icon">♙</span>ผู้ใช้งาน</a>
      <?php endif; ?>
    </nav>
    <div class="sidebar-bottom"><span class="status-dot"></span>ระบบจัดเก็บสื่อภายใน</div>
  </aside>
  <div class="app-main">
    <header class="topbar">
      <button class="icon-button menu-toggle" id="menuToggle" type="button" aria-label="เปิดเมนู">☰</button>
      <div class="topbar-title"><?= e($pageTitle) ?></div>
      <div class="topbar-user">
        <button type="button" id="themeToggleBtn" class="theme-toggle-btn" aria-label="สลับโหมดมืด/สว่าง" title="สลับโหมดมืด/สว่าง"><span class="theme-icon">🌙</span></button>
        <span class="avatar"><?= e(mb_substr($viewer['name'], 0, 1)) ?></span><span class="user-meta"><strong><?= e($viewer['name']) ?></strong><small><?= $viewer['role'] === 'admin' ? 'ผู้ดูแลระบบ' : 'เจ้าหน้าที่' ?></small></span>
        <form method="post" action="<?= e(url('logout.php')) ?>"><?= csrf_field() ?><button class="button button-quiet" type="submit">ออกจากระบบ</button></form>
      </div>
    </header>
    <main class="page-content">
      <?php if ($flash): ?><div class="alert alert-<?= e($flash['type'] === 'success' ? 'success' : 'error') ?>" role="status"><?= e($flash['message']) ?></div><?php endif; ?>
<?php else: ?>
  <main class="auth-layout">
    <?php if ($flash): ?><div class="auth-flash alert alert-<?= e($flash['type'] === 'success' ? 'success' : 'error') ?>" role="status"><?= e($flash['message']) ?></div><?php endif; ?>
<?php endif; ?>
