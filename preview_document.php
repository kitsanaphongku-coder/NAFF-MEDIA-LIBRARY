<?php
declare(strict_types=1);
require __DIR__ . '/includes/bootstrap.php';
$viewer = require_login();

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: 0;
$statement = db()->prepare('SELECT d.*, u.name AS uploader_name, dc.name AS category_name FROM documents d JOIN document_categories dc ON dc.id = d.category_id LEFT JOIN users u ON u.id = d.uploaded_by WHERE d.id = ?');
$statement->execute([$id]);
$doc = $statement->fetch();

if (!$doc) {
    http_response_code(404);
    exit('ไม่พบเอกสาร');
}
if (!can_view_document($doc, $viewer)) {
    http_response_code(404);
    exit('ไม่พบเอกสาร');
}

$path = document_file_path($doc['stored_name']);
if (!is_file($path)) {
    http_response_code(404);
    exit('ไม่พบไฟล์เอกสารต้นฉบับบนเซิร์ฟเวอร์');
}

$raw = (string) ($_GET['raw'] ?? '') === '1';
$ext = strtolower($doc['extension']);

// Raw stream mode for iframe / fetch()
if ($raw) {
    header('X-Content-Type-Options: nosniff');
    $contentType = match ($ext) {
        'pdf' => 'application/pdf',
        'txt', 'csv' => 'text/plain; charset=utf-8',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'doc' => 'application/msword',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'xls' => 'application/vnd.ms-excel',
        'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        default => $doc['mime_type'],
    };

    header('Content-Type: ' . $contentType);
    header('Content-Disposition: inline; filename="' . rawurlencode($doc['original_name']) . '"');
    header('Content-Length: ' . filesize($path));
    readfile($path);
    exit;
}

$pageTitle = 'ดูตัวอย่างเอกสาร - ' . $doc['title'];
require __DIR__ . '/includes/header.php';

$rawUrl = url('preview_document.php?id=' . $id . '&raw=1');
$downloadUrl = url('download_document.php?id=' . $id);

$sizeKb = (int) $doc['file_size'] / 1024;
$sizeFormatted = $sizeKb >= 1024
    ? number_format($sizeKb / 1024, 2) . ' MB'
    : number_format($sizeKb, 1) . ' KB';

$typeConfig = match ($ext) {
    'pdf' => ['name' => 'PDF Document', 'badge' => 'PDF', 'bg' => '#fee2e2', 'color' => '#dc2626', 'icon' => '📕'],
    'doc', 'docx' => ['name' => 'Microsoft Word', 'badge' => 'WORD', 'bg' => '#dbeafe', 'color' => '#2563eb', 'icon' => '📘'],
    'xls', 'xlsx' => ['name' => 'Microsoft Excel', 'badge' => 'EXCEL', 'bg' => '#dcfce7', 'color' => '#16a34a', 'icon' => '📗'],
    'ppt', 'pptx' => ['name' => 'Microsoft PowerPoint', 'badge' => 'PPT', 'bg' => '#ffedd5', 'color' => '#ea580c', 'icon' => '📙'],
    default => ['name' => 'Text Document', 'badge' => strtoupper($ext), 'bg' => '#f1f5f9', 'color' => '#475569', 'icon' => '📄'],
};
?>
<style>
  /* Word Document Live Viewer Styling */
  .word-viewer-shell {
    width: 100%;
    background: #e9edf4;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 650px;
    box-shadow: inset 0 2px 6px rgba(0,0,0,0.06);
  }
  .word-viewer-toolbar {
    background: #ffffff;
    border-bottom: 1px solid #cbd5e1;
    padding: 8px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
  }
  .word-viewer-tools {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .word-page-stage {
    padding: 30px 20px;
    overflow: auto;
    max-height: 80vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 24px;
    transform-origin: top center;
    transition: transform .2s ease;
  }
  /* docx-preview generated page style */
  .docx-wrapper {
    background: transparent !important;
    padding: 0 !important;
  }
  .docx-wrapper > section.docx {
    background: #ffffff !important;
    box-shadow: 0 8px 30px rgba(0,0,0,0.12) !important;
    border: 1px solid #d1d5db !important;
    border-radius: 2px !important;
    margin-bottom: 24px !important;
  }
  /* Excel Viewer Styling */
  .excel-sheet-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
    font-size: 13px;
  }
  .excel-sheet-table th, .excel-sheet-table td {
    border: 1px solid #cbd5e1;
    padding: 6px 12px;
    white-space: nowrap;
  }
  .excel-sheet-table th {
    background: #f1f5f9;
    font-weight: 600;
    color: #475569;
  }
</style>

<!-- External/Local Libraries for Instant Live Rendering -->
<script src="<?= e(url('assets/js/jszip.min.js')) ?>"></script>
<script src="<?= e(url('assets/js/docx-preview.min.js')) ?>"></script>
<script src="<?= e(url('assets/js/xlsx.full.min.js')) ?>"></script>

<section class="page-heading preview-heading">
  <div>
    <p class="eyebrow">DOCUMENT PREVIEW</p>
    <h1><?= e($doc['title']) ?></h1>
    <p class="muted">
      <span style="display: inline-block; padding: 2px 7px; border-radius: 5px; font-weight: 700; font-size: 10px; background: <?= $typeConfig['bg'] ?>; color: <?= $typeConfig['color'] ?>;">
        <?= $typeConfig['badge'] ?>
      </span>
      &nbsp;·&nbsp;หมวดหมู่ <?= e($doc['category_name']) ?> · <?= e($doc['original_name']) ?> (<?= e($sizeFormatted) ?>) · อัปโหลดโดย <?= e($doc['uploader_name'] ?? 'ไม่ระบุ') ?>
    </p>
  </div>
  <div class="preview-actions" style="display: flex; gap: 8px;">
    <a class="button button-secondary" href="<?= e(url('documents.php')) ?>">
      <span aria-hidden="true">←</span> กลับไปคลังเอกสาร
    </a>
    <?php if (can_manage_document($doc, $viewer)): ?>
      <a class="button button-quiet" href="<?= e(url('edit_document.php?id=' . $id)) ?>">
        ✎ แก้ไขเอกสาร
      </a>
    <?php endif; ?>
    <a class="button button-primary" href="<?= e($downloadUrl) ?>">
      <span aria-hidden="true">↓</span> ดาวน์โหลดเอกสาร
    </a>
  </div>
</section>

<section class="asset-preview-panel panel">
  <div class="asset-preview-toolbar">
    <span class="asset-preview-indicator"><span></span> ตัวอย่างเอกสารจริง</span>
    <span class="asset-preview-format"><?= e($typeConfig['name']) ?> (<?= strtoupper($ext) ?>)</span>
  </div>

  <div class="asset-preview-stage" style="padding: 16px; background: #eef2f6;">

    <?php if ($ext === 'docx'): ?>
      <!-- LIVE WORD (.DOCX) VIEWER LIKE REAL MICROSOFT WORD -->
      <div class="word-viewer-shell">
        <div class="word-viewer-toolbar">
          <div style="display: flex; align-items: center; gap: 8px; font-weight: 600; color: #1e3a8a;">
            <span style="font-size: 16px;">📘</span>
            <span>Microsoft Word Preview · หน้าเอกสารจริง</span>
          </div>
          <div class="word-viewer-tools">
            <button type="button" class="button button-quiet button-small" onclick="zoomDoc(-0.1)" title="ย่อหน้ากระดาษ">🔍 -</button>
            <span id="zoom-text" style="font-size: 12px; font-weight: 600; min-width: 45px; text-align: center;">100%</span>
            <button type="button" class="button button-quiet button-small" onclick="zoomDoc(0.1)" title="ขยายหน้ากระดาษ">🔍 +</button>
            <button type="button" class="button button-quiet button-small" onclick="resetZoomDoc()" title="ขนาดปกติ">100%</button>
            <a class="button button-primary button-small" href="<?= e($downloadUrl) ?>" style="margin-left: 8px;">ดาวน์โหลดไฟล์ Word</a>
          </div>
        </div>

        <div id="doc-loading" style="padding: 60px 20px; text-align: center; color: #475569;">
          <div style="font-size: 28px; margin-bottom: 12px; animation: spin 1s linear infinite;">⏳</div>
          <strong style="font-size: 15px; display: block;">กำลังประมวลผลหน้าเอกสาร Word...</strong>
          <small style="color: #64748b;">โปรดรอสักครู่ ระบบกำลังเรนเดอร์หน้ากระดาษ</small>
        </div>

        <div class="word-page-stage" id="word-zoom-container">
          <div id="word-render-target"></div>
        </div>
      </div>

      <script>
        let currentZoom = 1.0;
        function zoomDoc(step) {
          currentZoom = Math.min(1.8, Math.max(0.6, currentZoom + step));
          applyZoom();
        }
        function resetZoomDoc() {
          currentZoom = 1.0;
          applyZoom();
        }
        function applyZoom() {
          const container = document.getElementById('word-zoom-container');
          container.style.transform = `scale(${currentZoom})`;
          document.getElementById('zoom-text').innerText = Math.round(currentZoom * 100) + '%';
        }

        // Render .docx in-browser using docx-preview
        (function() {
          const fileUrl = <?= json_encode($rawUrl) ?>;
          fetch(fileUrl)
            .then(res => {
              if (!res.ok) throw new Error('โหลดไฟล์เอกสารไม่สำเร็จ');
              return res.blob();
            })
            .then(blob => {
              const target = document.getElementById('word-render-target');
              return docx.renderAsync(blob, target, null, {
                inWrapper: true,
                ignoreWidth: false,
                ignoreHeight: false,
                breakPages: true,
                experimental: true
              });
            })
            .then(() => {
              document.getElementById('doc-loading').style.display = 'none';
            })
            .catch(err => {
              console.error(err);
              document.getElementById('doc-loading').innerHTML = `
                <div style="background: #ffffff; padding: 30px; border-radius: 8px; max-width: 500px; margin: 0 auto; box-shadow: 0 4px 15px rgba(0,0,0,0.08);">
                  <div style="font-size: 36px; margin-bottom: 10px;">📘</div>
                  <strong style="font-size: 16px; color: #0f172a; display: block; margin-bottom: 8px;">ไม่สามารถแสดงตัวอย่างหน้ากระดาษอัตโนมัติได้</strong>
                  <p style="font-size: 13px; color: #64748b; margin-bottom: 16px;">ไฟล์ Word นี้อาจมีรูปแบบพิเศษ หรือสร้างด้วยเวอร์ชันเก่า</p>
                  <a class="button button-primary" href="<?= e($downloadUrl) ?>">คลิกดาวน์โหลดเพื่อเปิดดูใน Microsoft Word</a>
                </div>
              `;
            });
        })();
      </script>

    <?php elseif ($ext === 'pdf'): ?>
      <!-- LIVE PDF VIEWER -->
      <iframe src="<?= e($rawUrl) ?>" style="width: 100%; height: min(78vh, 950px); border: 0; border-radius: 8px; background: #fff; box-shadow: 0 8px 28px #18223b18;" title="ตัวอย่างเอกสาร <?= e($doc['title']) ?>"></iframe>

    <?php elseif (in_array($ext, ['xlsx', 'xls'], true)): ?>
      <!-- LIVE EXCEL VIEWER -->
      <div class="word-viewer-shell">
        <div class="word-viewer-toolbar">
          <div style="display: flex; align-items: center; gap: 8px; font-weight: 600; color: #15803d;">
            <span style="font-size: 16px;">📗</span>
            <span>Microsoft Excel Preview · ตารางข้อมูลจริง</span>
          </div>
          <div>
            <a class="button button-primary button-small" href="<?= e($downloadUrl) ?>">ดาวน์โหลดไฟล์ Excel</a>
          </div>
        </div>

        <div id="excel-loading" style="padding: 60px 20px; text-align: center; color: #475569;">
          <div style="font-size: 28px; margin-bottom: 12px;">⏳</div>
          <strong style="font-size: 15px; display: block;">กำลังอ่านตาราง Excel...</strong>
        </div>

        <div id="excel-render-target" style="padding: 20px; overflow: auto; max-height: 75vh; display: none;"></div>
      </div>

      <script>
        (function() {
          const fileUrl = <?= json_encode($rawUrl) ?>;
          fetch(fileUrl)
            .then(res => res.arrayBuffer())
            .then(ab => {
              const wb = XLSX.read(ab, { type: 'array' });
              const sheetName = wb.SheetNames[0];
              const ws = wb.Sheets[sheetName];
              const html = XLSX.utils.sheet_to_html(ws, { header: '', footer: '' });

              const target = document.getElementById('excel-render-target');
              target.innerHTML = `
                <div style="background: white; border-radius: 6px; box-shadow: 0 4px 15px rgba(0,0,0,0.06); padding: 15px; overflow: auto;">
                  <h3 style="font-size: 14px; font-weight: 700; margin: 0 0 12px; color: #166534;">📊 แผ่นงาน: ${sheetName}</h3>
                  ${html}
                </div>
              `;
              // Add classes to tables
              const table = target.querySelector('table');
              if (table) {
                table.className = 'excel-sheet-table';
              }
              document.getElementById('excel-loading').style.display = 'none';
              target.style.display = 'block';
            })
            .catch(err => {
              console.error(err);
              document.getElementById('excel-loading').innerHTML = `
                <div style="background: white; padding: 24px; border-radius: 8px; max-width: 480px; margin: 0 auto;">
                  <p>ไม่สามารถเปิดอ่านตาราง Excel อัตโนมัติได้</p>
                  <a class="button button-primary" href="<?= e($downloadUrl) ?>">ดาวน์โหลดเพื่อเปิดดูใน Excel</a>
                </div>
              `;
            });
        })();
      </script>

    <?php elseif (in_array($ext, ['txt', 'csv'], true)): ?>
      <!-- TEXT / CSV VIEWER -->
      <?php
      $fileContent = @file_get_contents($path, false, null, 0, 100000);
      $isTruncated = filesize($path) > 100000;
      ?>
      <div style="width: 100%; max-width: 1000px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 4px 15px rgba(0,0,0,0.06); overflow: hidden;">
        <div style="background: #f8fafc; padding: 10px 16px; border-bottom: 1px solid #cbd5e1; font-size: 12px; font-weight: 600; color: #475569; display: flex; justify-content: space-between;">
          <span>เนื้อหาเอกสาร (Text Preview)</span>
          <span><?= e($sizeFormatted) ?></span>
        </div>
        <pre style="margin: 0; padding: 20px; font-family: 'Consolas', 'Monaco', monospace; font-size: 13px; line-height: 1.6; max-height: 65vh; overflow: auto; color: #0f172a; white-space: pre-wrap; word-break: break-all;"><?= e((string) $fileContent) ?></pre>
        <?php if ($isTruncated): ?>
          <div style="background: #fffbeb; padding: 8px 16px; font-size: 11px; color: #b45309; border-top: 1px solid #fef3c7;">
            * ไฟล์มีขนาดใหญ่ ระบบแสดงตัวอย่างเฉพาะ 100 KB แรก ดาวน์โหลดไฟล์เต็มเพื่อดูทั้งหมด
          </div>
        <?php endif; ?>
      </div>

    <?php elseif (in_array($ext, ['pptx', 'ppt'], true)): ?>
      <!-- LIVE POWERPOINT (.PPTX) VIEWER -->
      <div class="word-viewer-shell" id="pptx-viewer-shell" style="background: #1e1e24; border: 1px solid #334155;">
        <div class="word-viewer-toolbar" style="background: #0f172a; color: #f8fafc; border-bottom: 1px solid #334155;">
          <div style="display: flex; align-items: center; gap: 10px; font-weight: 600;">
            <span style="font-size: 18px;">📙</span>
            <span style="color: #fdba74;">Microsoft PowerPoint Presentation · ดูสไลด์จริง</span>
          </div>
          <div class="word-viewer-tools">
            <button type="button" class="button button-quiet button-small" onclick="prevSlide()" style="color: #f8fafc; background: #334155;" title="สไลด์ก่อนหน้า (←)">◀ ก่อนหน้า</button>
            <span id="slide-counter" style="color: #fed7aa; font-weight: 700; font-size: 13px; min-width: 90px; text-align: center;">กำลังโหลด...</span>
            <button type="button" class="button button-quiet button-small" onclick="nextSlide()" style="color: #f8fafc; background: #334155;" title="สไลด์ถัดไป (→)">ถัดไป ▶</button>
            <button type="button" class="button button-quiet button-small" onclick="toggleFullscreen()" style="color: #f8fafc; background: #334155;" title="เต็มหน้าจอ">⛶ เต็มจอ</button>
            <a class="button button-primary button-small" href="<?= e($downloadUrl) ?>" style="margin-left: 8px;">ดาวน์โหลด PPTX</a>
          </div>
        </div>

        <div id="pptx-loading" style="padding: 70px 20px; text-align: center; color: #cbd5e1;">
          <div style="font-size: 32px; margin-bottom: 12px;">⏳</div>
          <strong style="font-size: 16px; display: block; color: #ffffff;">กำลังเตรียมสไลด์ PowerPoint...</strong>
          <small style="color: #94a3b8;">ระบบกำลังแยกรูปภาพ ข้อความ และแผ่นสไลด์นำเสนอ</small>
        </div>

        <div id="pptx-stage-container" style="display: none; min-height: 560px; max-height: 80vh; background: #18181b;">
          <!-- Left: Thumbnails -->
          <div id="pptx-thumbnails-list" style="width: 220px; flex: 0 0 220px; background: #0f172a; border-right: 1px solid #334155; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px;">
          </div>
          <!-- Center: Active Slide -->
          <div style="flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px; overflow: auto; background: #1e293b;">
            <div id="active-slide-card" style="width: min(100%, 940px); aspect-ratio: 16/9; background: #ffffff; border-radius: 8px; box-shadow: 0 16px 40px rgba(0,0,0,0.4); padding: 36px 44px; display: flex; flex-direction: column; position: relative; overflow: hidden; color: #0f172a;">
            </div>
          </div>
        </div>
      </div>

      <script>
        (async function() {
          const fileUrl = <?= json_encode($rawUrl) ?>;
          const loadingEl = document.getElementById('pptx-loading');
          const stageEl = document.getElementById('pptx-stage-container');
          const thumbnailsEl = document.getElementById('pptx-thumbnails-list');
          const slideCardEl = document.getElementById('active-slide-card');
          const counterEl = document.getElementById('slide-counter');

          try {
            const res = await fetch(fileUrl);
            if (!res.ok) throw new Error('โหลดไฟล์ไม่สำเร็จ');
            const blob = await res.blob();
            const zip = await JSZip.loadAsync(blob);

            // Find slides
            const slideFileNames = [];
            zip.forEach((path) => {
              const match = path.match(/^ppt\/slides\/slide(\d+)\.xml$/);
              if (match) {
                slideFileNames.push({ path, num: parseInt(match[1], 10) });
              }
            });

            slideFileNames.sort((a, b) => a.num - b.num);
            if (slideFileNames.length === 0) throw new Error('ไม่พบสไลด์ในไฟล์นำเสนอนี้');

            // Extract media cache
            const mediaCache = {};
            const mediaPromises = [];
            zip.forEach((path, entry) => {
              if (path.startsWith('ppt/media/')) {
                const ext = path.split('.').pop().toLowerCase();
                let mime = 'image/png';
                if (ext === 'jpeg' || ext === 'jpg') mime = 'image/jpeg';
                else if (ext === 'svg') mime = 'image/svg+xml';
                else if (ext === 'webp') mime = 'image/webp';
                else if (ext === 'gif') mime = 'image/gif';

                mediaPromises.push(
                  entry.async('blob').then(b => {
                    mediaCache[path] = URL.createObjectURL(new Blob([b], { type: mime }));
                  })
                );
              }
            });
            await Promise.all(mediaPromises);

            // Check thumbnail cover
            let coverThumbUrl = null;
            const thumbEntry = zip.file('docProps/thumbnail.jpeg');
            if (thumbEntry) {
              const tbBlob = await thumbEntry.async('blob');
              coverThumbUrl = URL.createObjectURL(new Blob([tbBlob], { type: 'image/jpeg' }));
            }

            // Parse each slide XML
            const slidesData = [];
            const parser = new DOMParser();

            for (let i = 0; i < slideFileNames.length; i++) {
              const item = slideFileNames[i];
              const xmlStr = await zip.file(item.path).async('string');
              const doc = parser.parseFromString(xmlStr, 'application/xml');

              // Parse rels
              const relsPath = `ppt/slides/_rels/slide${item.num}.xml.rels`;
              const relsFile = zip.file(relsPath);
              const relMap = {};
              if (relsFile) {
                const relXml = await relsFile.async('string');
                const relDoc = parser.parseFromString(relXml, 'application/xml');
                const relEls = relDoc.getElementsByTagName('Relationship');
                for (let r = 0; r < relEls.length; r++) {
                  const id = relEls[r].getAttribute('Id');
                  const target = relEls[r].getAttribute('Target');
                  if (id && target) {
                    const normTarget = target.replace(/^\.\.\//, 'ppt/');
                    relMap[id] = mediaCache[normTarget] || null;
                  }
                }
              }

              let slideTitle = '';
              const paragraphs = [];
              const slideImages = [];

              // Pictures
              const pics = doc.getElementsByTagName('p:pic');
              for (let p = 0; p < pics.length; p++) {
                const blip = pics[p].getElementsByTagName('a:blip')[0];
                if (blip) {
                  const embedId = blip.getAttribute('r:embed');
                  if (embedId && relMap[embedId]) {
                    slideImages.push(relMap[embedId]);
                  }
                }
              }

              // Shapes
              const shapes = doc.getElementsByTagName('p:sp');
              for (let s = 0; s < shapes.length; s++) {
                const sp = shapes[s];
                const nvPr = sp.getElementsByTagName('p:nvPr')[0];
                let isTitle = false;
                if (nvPr) {
                  const ph = nvPr.getElementsByTagName('p:ph')[0];
                  if (ph) {
                    const type = ph.getAttribute('type');
                    if (type === 'title' || type === 'ctrTitle') isTitle = true;
                  }
                }

                const pEls = sp.getElementsByTagName('a:p');
                for (let pIdx = 0; pIdx < pEls.length; pIdx++) {
                  const tEls = pEls[pIdx].getElementsByTagName('a:t');
                  let text = '';
                  for (let tIdx = 0; tIdx < tEls.length; tIdx++) text += tEls[tIdx].textContent;
                  text = text.trim();
                  if (text) {
                    if (isTitle && !slideTitle) slideTitle = text;
                    else paragraphs.push(text);
                  }
                }
              }

              if (!slideTitle && paragraphs.length > 0) slideTitle = paragraphs.shift();

              slidesData.push({
                num: item.num,
                displayNum: i + 1,
                title: slideTitle || `สไลด์ที่ ${i + 1}`,
                paragraphs: paragraphs,
                images: slideImages,
                coverThumb: (i === 0 && coverThumbUrl) ? coverThumbUrl : null
              });
            }

            let currentSlideIndex = 0;
            const totalSlides = slidesData.length;

            function renderSlide(index) {
              currentSlideIndex = Math.max(0, Math.min(totalSlides - 1, index));
              const s = slidesData[currentSlideIndex];
              counterEl.textContent = `สไลด์ ${currentSlideIndex + 1} / ${totalSlides}`;

              const allThumbs = thumbnailsEl.querySelectorAll('.pptx-thumb-item');
              allThumbs.forEach((th, idx) => {
                if (idx === currentSlideIndex) {
                  th.style.borderColor = '#ea580c';
                  th.style.background = '#1e293b';
                  th.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                } else {
                  th.style.borderColor = '#334155';
                  th.style.background = '#0f172a';
                }
              });

              let contentHtml = '';
              if (s.coverThumb && currentSlideIndex === 0) {
                contentHtml = `
                  <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                    <img src="${s.coverThumb}" alt="Cover Slide" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 4px;">
                  </div>
                `;
              } else {
                const imageTags = s.images.map(imgSrc => `
                  <img src="${imgSrc}" style="max-height: 200px; max-width: 48%; object-fit: contain; border-radius: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); margin: 6px;" alt="Slide Image">
                `).join('');

                const paragraphsHtml = s.paragraphs.map(p => `
                  <li style="margin-bottom: 10px; line-height: 1.5; font-size: clamp(14px, 1.6vw, 17px); color: #334155;">
                    ${p}
                  </li>
                `).join('');

                contentHtml = `
                  <div style="border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 18px;">
                    <h2 style="font-size: clamp(20px, 2.2vw, 26px); font-weight: 700; color: #0f172a; margin: 0; line-height: 1.3;">
                      ${s.title}
                    </h2>
                  </div>
                  <div style="flex: 1; display: flex; gap: 20px; align-items: flex-start; overflow-y: auto;">
                    <div style="flex: 1;">
                      ${paragraphsHtml ? `<ul style="padding-left: 22px; margin: 0;">${paragraphsHtml}</ul>` : '<p style="color: #94a3b8; font-style: italic;">(ไม่มีข้อความในสไลด์นี้)</p>'}
                    </div>
                    ${imageTags ? `<div style="display: flex; flex-wrap: wrap; justify-content: center; align-items: center; max-width: 45%;">${imageTags}</div>` : ''}
                  </div>
                  <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 10px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #94a3b8;">
                    <span>NAFF Media Library · PowerPoint Presentation</span>
                    <span>สไลด์ ${s.displayNum} / ${totalSlides}</span>
                  </div>
                `;
              }

              slideCardEl.innerHTML = contentHtml;
            }

            thumbnailsEl.innerHTML = '';
            slidesData.forEach((s, idx) => {
              const item = document.createElement('div');
              item.className = 'pptx-thumb-item';
              item.style.cssText = 'border: 2px solid #334155; border-radius: 6px; padding: 8px 10px; cursor: pointer; transition: all .15s; background: #0f172a; color: #f8fafc;';
              item.innerHTML = `
                <div style="font-size: 10px; font-weight: 700; color: #fb923c; margin-bottom: 2px;">สไลด์ ${s.displayNum}</div>
                <div style="font-size: 11px; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${s.title}</div>
              `;
              item.onclick = () => renderSlide(idx);
              thumbnailsEl.appendChild(item);
            });

            window.prevSlide = () => renderSlide(currentSlideIndex - 1);
            window.nextSlide = () => renderSlide(currentSlideIndex + 1);

            window.addEventListener('keydown', (e) => {
              if (e.key === 'ArrowLeft') prevSlide();
              if (e.key === 'ArrowRight') nextSlide();
            });

            window.toggleFullscreen = () => {
              const el = document.getElementById('pptx-viewer-shell');
              if (!document.fullscreenElement) {
                el.requestFullscreen().catch(() => {});
              } else {
                document.exitFullscreen();
              }
            };

            loadingEl.style.display = 'none';
            stageEl.style.display = 'flex';
            renderSlide(0);

          } catch (err) {
            console.error(err);
            loadingEl.innerHTML = `
              <div style="background: #0f172a; padding: 30px; border-radius: 8px; max-width: 500px; margin: 0 auto;">
                <div style="font-size: 36px; margin-bottom: 10px;">📙</div>
                <strong style="font-size: 16px; color: #ffffff; display: block; margin-bottom: 8px;">ไม่สามารถแยกสไลด์อัตโนมัติได้</strong>
                <p style="font-size: 13px; color: #94a3b8; margin-bottom: 16px;">${err.message || ''}</p>
                <a class="button button-primary" href="<?= e($downloadUrl) ?>">ดาวน์โหลดเพื่อเปิดดูใน PowerPoint</a>
              </div>
            `;
          }
        })();
      </script>

    <?php else: ?>
      <!-- OTHER FORMATS (Older .doc) -->
      <div style="width: 100%; max-width: 650px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 8px 25px rgba(0,0,0,0.06); padding: 36px 30px; text-align: center;">
        <div style="width: 76px; height: 76px; margin: 0 auto 16px; border-radius: 20px; background: <?= $typeConfig['bg'] ?>; color: <?= $typeConfig['color'] ?>; display: grid; place-items: center; font-size: 36px;">
          <?= $typeConfig['icon'] ?>
        </div>
        <h2 style="font-size: 20px; font-weight: 700; color: #0f172a; margin: 0 0 8px;"><?= e($doc['title']) ?></h2>
        <p style="font-size: 13px; color: #64748b; margin: 0 0 20px;"><?= e($doc['original_name']) ?></p>

        <?php if (!empty($doc['description'])): ?>
          <div style="background: #f8fafc; border: 1px solid #f1f5f9; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; text-align: left; font-size: 13px; color: #334155;">
            <strong style="display: block; font-size: 11px; text-transform: uppercase; color: #94a3b8; margin-bottom: 4px;">รายละเอียด</strong>
            <?= nl2br(e($doc['description'])) ?>
          </div>
        <?php endif; ?>

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; background: #f8fafc; border-radius: 8px; padding: 14px; margin-bottom: 24px; font-size: 12px; text-align: left;">
          <div><span style="color: #64748b;">ประเภทเอกสาร:</span> <strong style="color: #0f172a;"><?= e($typeConfig['name']) ?></strong></div>
          <div><span style="color: #64748b;">ขนาดไฟล์:</span> <strong style="color: #0f172a;"><?= e($sizeFormatted) ?></strong></div>
          <div><span style="color: #64748b;">ผู้อัปโหลด:</span> <strong style="color: #0f172a;"><?= e($doc['uploader_name'] ?? 'ไม่ระบุ') ?></strong></div>
          <div><span style="color: #64748b;">วันที่อัปโหลด:</span> <strong style="color: #0f172a;"><?= e(date('d/m/Y H:i', strtotime($doc['created_at']))) ?></strong></div>
        </div>

        <div style="display: flex; justify-content: center; gap: 12px;">
          <a class="button button-primary" href="<?= e($downloadUrl) ?>" style="min-height: 44px; padding: 0 24px; font-size: 14px;">
            <span aria-hidden="true">↓</span> ดาวน์โหลดไฟล์
          </a>
        </div>
      </div>
    <?php endif; ?>

  </div>
</section>

<?php require __DIR__ . '/includes/footer.php'; ?>
