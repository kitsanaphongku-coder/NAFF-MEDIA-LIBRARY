const menuToggle = document.querySelector('#menuToggle');
const sidebar = document.querySelector('#sidebar');

menuToggle?.addEventListener('click', () => {
  sidebar?.classList.toggle('sidebar-open');
  document.body.classList.toggle('menu-visible');
});

document.querySelectorAll('form[data-confirm]').forEach((form) => {
  form.addEventListener('submit', (event) => {
    if (!window.confirm(form.dataset.confirm)) event.preventDefault();
  });
});

document.addEventListener('click', (event) => {
  if (window.innerWidth <= 760 && document.body.classList.contains('menu-visible') && !sidebar?.contains(event.target) && !menuToggle?.contains(event.target)) {
    sidebar?.classList.remove('sidebar-open');
    document.body.classList.remove('menu-visible');
  }
});

const videoThumbnails = document.querySelectorAll('.video-thumbnail-source[data-src]');
const loadVideoThumbnail = (video) => {
  const source = video.dataset.src;
  if (!source || video.dataset.thumbnailLoading === 'true') return;

  video.dataset.thumbnailLoading = 'true';
  video.src = source;

  const captureFrame = () => {
    if (video.dataset.thumbnailReady === 'true' || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    if (!video.videoWidth || !video.videoHeight) return;

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) return;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnail = canvas.toDataURL('image/jpeg', 0.82);
      const container = video.parentElement;
      if (!container) return;

      container.style.backgroundImage = `url("${thumbnail}")`;
      container.classList.add('has-video-thumbnail');
      video.dataset.thumbnailReady = 'true';
      video.pause();
      video.removeAttribute('src');
      video.load();
    } catch (error) {
      console.warn('Could not generate video thumbnail.', error);
    }
  };

  video.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(video.duration) && video.duration > 0.12) {
      try {
        video.currentTime = 0.12;
      } catch (error) {
        console.warn('Could not seek video for thumbnail.', error);
      }
    } else {
      captureFrame();
    }
  }, { once: true });
  video.addEventListener('seeked', captureFrame, { once: true });
  video.addEventListener('loadeddata', captureFrame, { once: true });
  video.load();
};

if ('IntersectionObserver' in window) {
  const thumbnailObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        observer.unobserve(entry.target);
        loadVideoThumbnail(entry.target);
      }
    });
  }, { rootMargin: '120px' });

  videoThumbnails.forEach((video) => thumbnailObserver.observe(video));
} else {
  videoThumbnails.forEach(loadVideoThumbnail);
}

// ----------------------------------------------------
// 1. Dark Mode / Theme Toggle
// ----------------------------------------------------
const themeBtn = document.querySelector('#themeToggleBtn');
const updateThemeUI = (theme) => {
  if (!themeBtn) return;
  const icon = themeBtn.querySelector('.theme-icon');
  if (icon) {
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
};

const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
updateThemeUI(currentTheme);

themeBtn?.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('naff_theme', newTheme);
  updateThemeUI(newTheme);
});

// ----------------------------------------------------
// 2. Batch Download (Multiple Selection & ZIP Download)
// ----------------------------------------------------
const selectAllCheckbox = document.querySelector('#selectAllCheckbox');
const itemCheckboxes = document.querySelectorAll('.batch-item-checkbox');
const batchDownloadBtn = document.querySelector('#batchDownloadBtn');
const countBadge = document.querySelector('#selectedCountBadge');

const updateBatchState = () => {
  const checked = document.querySelectorAll('.batch-item-checkbox:checked');
  const count = checked.length;
  if (countBadge) countBadge.textContent = count;
  if (batchDownloadBtn) batchDownloadBtn.disabled = count === 0;

  if (selectAllCheckbox && itemCheckboxes.length > 0) {
    selectAllCheckbox.checked = count === itemCheckboxes.length;
    selectAllCheckbox.indeterminate = count > 0 && count < itemCheckboxes.length;
  }

  // Highlight card or table row when selected
  itemCheckboxes.forEach((cb) => {
    const card = cb.closest('.media-card');
    if (card) {
      if (cb.checked) {
        card.classList.add('media-card-selected');
      } else {
        card.classList.remove('media-card-selected');
      }
    }
    const row = cb.closest('tr');
    if (row) {
      if (cb.checked) {
        row.classList.add('table-row-selected');
      } else {
        row.classList.remove('table-row-selected');
      }
    }
  });
};

selectAllCheckbox?.addEventListener('change', () => {
  const isChecked = selectAllCheckbox.checked;
  itemCheckboxes.forEach((cb) => {
    cb.checked = isChecked;
  });
  updateBatchState();
});

itemCheckboxes.forEach((cb) => {
  cb.addEventListener('change', updateBatchState);
});

