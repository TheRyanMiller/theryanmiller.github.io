(function () {
  var gallery = document.querySelector('[data-photo-gallery]');
  var lightbox = document.querySelector('[data-photo-lightbox]');
  if (!gallery || !lightbox) return;

  var items = Array.prototype.slice.call(gallery.querySelectorAll('[data-photo-item]'));
  var image = lightbox.querySelector('[data-photo-lightbox-image]');
  var activeItem = null;
  var pendingOriginal = null;

  // Native lazy loading can fetch several screens of photos in advance.
  function loadPreview(item) {
    var preview = item.querySelector('template');
    if (preview) preview.replaceWith(preview.content);
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        loadPreview(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '256px 0px' });
    items.forEach(function (item) {
      if (item.querySelector('template')) observer.observe(item);
    });
  } else {
    items.forEach(loadPreview);
  }

  function clearImage() {
    if (pendingOriginal) pendingOriginal.removeAttribute('src');
    pendingOriginal = null;
    image.removeAttribute('src');
  }

  function open(item) {
    loadPreview(item);
    var index = items.indexOf(item);
    var thumb = item.querySelector('img');
    var src = item.dataset.photoSrc;
    var width = Number(item.dataset.photoWidth);
    var height = Number(item.dataset.photoHeight);

    if (typeof lightbox.showModal !== 'function') {
      window.open(src, '_blank', 'noopener');
      return;
    }

    // A second photo can open before the previous close event fires.
    if (activeItem) clearImage();
    activeItem = item;
    lightbox.style.setProperty('--photo-width', width + 'px');
    lightbox.style.setProperty('--photo-ratio', width / height);
    lightbox.style.backgroundImage = item.style.getPropertyValue('--placeholder');
    image.width = width;
    image.height = height;
    image.alt = 'Photo ' + (index + 1) + ' of ' + items.length;
    document.documentElement.classList.add('has-photo-lightbox');
    lightbox.showModal();

    // Early taps can arrive before currentSrc is set. Wait for the selected
    // thumbnail instead of starting a second download of the fallback size.
    function showPreview() {
      if (activeItem === item && !image.hasAttribute('src')) image.src = thumb.currentSrc;
    }
    if (thumb.complete && thumb.naturalWidth) {
      showPreview();
    } else {
      thumb.loading = 'eager';
      thumb.addEventListener('load', showPreview, { once: true });
    }

    var full = new Image();
    pendingOriginal = full;
    full.src = src;
    full.decode().then(function () {
      if (pendingOriginal === full && lightbox.open) image.src = src;
    }, function () {});
  }

  gallery.addEventListener('click', function (event) {
    var item = event.target.closest('[data-photo-item]');
    if (item) open(item);
  });

  lightbox.addEventListener('click', function (event) {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener('close', function () {
    if (lightbox.open) return;
    clearImage();
    document.documentElement.classList.remove('has-photo-lightbox');
    if (activeItem) activeItem.focus();
    activeItem = null;
  });
}());
