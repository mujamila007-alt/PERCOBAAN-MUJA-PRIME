/* MUJA PRIME NAVIGATION V4 — frontend navigation only. */
(function () {
  'use strict';

  function finalizeNavigation() {
    const body = document.body;
    if (!body || !body.classList.contains('muja-unified-app')) return;

    // Start each fresh page view with the desktop rail compact.
    body.classList.add('muja-sidebar-collapsed');
    body.classList.remove('muja-saved-panel-collapsed');

    // The old mobile drawer navigation is replaced by the shared bottom app bar.
    document.querySelectorAll('.mobile-nav').forEach(function (nav) {
      nav.removeAttribute('aria-hidden');
      nav.setAttribute('aria-label', 'Navigasi utama');
    });

    const path = (window.location.pathname.replace(/\/+$/, '') || '/');
    const aliases = {
      '/detail-produk.html': '/semua-produk',
      '/list-produk.html': '/semua-produk',
      '/list-produk-2.html': '/semua-produk'
    };
    const activePath = aliases[path] || path;
    document.querySelectorAll('.mobile-nav-item[data-nav-route]').forEach(function (item) {
      const target = (item.getAttribute('data-nav-route') || '/').replace(/\/+$/, '') || '/';
      const active = target === activePath || (target !== '/' && activePath.startsWith(target + '/'));
      item.classList.toggle('active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    const trigger = document.getElementById('savedPanelToggle');
    if (trigger) {
      trigger.setAttribute('aria-controls', 'cartSidebar');
      trigger.setAttribute('aria-label', 'Buka produk tersimpan');
      trigger.setAttribute('aria-expanded', String(!!document.querySelector('#cartSidebar.open')));
      trigger.title = 'Produk tersimpan';
      trigger.onclick = function (event) {
        if (event) event.preventDefault();
        if (typeof window.toggleSavedPanel === 'function') window.toggleSavedPanel();
        else if (typeof window.toggleCart === 'function') window.toggleCart();
      };
    }

    // Remove any legacy floating saved-products shortcut after the header action exists.
    document.querySelectorAll('.muja-cart-shortcut,.workspace-rail-toggle.saved-rail-toggle').forEach(function (node) {
      if (node !== trigger) node.remove();
    });
  }

  if (document.readyState === 'complete') {
    finalizeNavigation();
  } else {
    window.addEventListener('load', finalizeNavigation, { once: true });
  }
})();
