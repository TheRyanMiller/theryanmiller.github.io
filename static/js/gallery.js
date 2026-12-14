(function () {
  var gallery = document.querySelector('[data-photo-gallery]');
  var lightbox = document.querySelector('[data-photo-lightbox]');
  if (!gallery || !lightbox) return;

  var items = Array.prototype.slice.call(gallery.querySelectorAll('[data-photo-item]'));
  var image = lightbox.querySelector('[data-photo-lightbox-image]');
  var activeItem = null;

  function open(item) {
    var index = items.indexOf(item);
    var thumb = item.querySelector('img');
    var src = item.dataset.photoSrc;
    var width = Number(item.dataset.photoWidth);
    var height = Number(item.dataset.photoHeight);
    activeItem = item;

    if (typeof lightbox.showModal !== 'function') {
      window.open(src, '_blank', 'noopener');
      return;
    }

    // Show the grid thumbnail at full size right away (it is already loaded),
    // then swap in the original once it has downloaded and decoded.
    lightbox.style.setProperty('--photo-width', width + 'px');
    lightbox.style.setProperty('--photo-ratio', width / height);
    image.width = width;
    image.height = height;
    image.src = thumb.currentSrc || thumb.src;
    image.alt = 'Photo ' + (index + 1) + ' of ' + items.length;
    document.documentElement.classList.add('has-photo-lightbox');
    lightbox.showModal();

    var full = new Image();
    full.src = src;
    full.decode().then(function () {
      if (activeItem === item && lightbox.open) image.src = src;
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
    document.documentElement.classList.remove('has-photo-lightbox');
    if (activeItem) activeItem.focus();
  });
}());
