<?php if ($viewer): ?>
    </main>
    <footer class="page-footer">NAFF Media Library <span>จัดการสื่ออย่างเป็นระบบ</span></footer>
  </div>
</div>
<?php else: ?>
  </main>
<?php endif; ?>
<script src="<?= e(url('assets/js/app.js?v=' . filemtime(__DIR__ . '/../assets/js/app.js'))) ?>" defer></script>
</body>
</html>
