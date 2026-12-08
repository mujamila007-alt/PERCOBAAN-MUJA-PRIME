/* MUJA PRIME progressive UX helpers. No business logic is replaced. */
// Desktop-only NEXABOT-style workspace controls. These only toggle layout classes.
window.toggleDesktopSidebar = function(){
  const body = document.body;
  if (!body) return;
  const collapsed = body.classList.toggle('muja-sidebar-collapsed');
  const button = document.getElementById('desktopSidebarToggle');
  if (button) {
    button.setAttribute('aria-expanded', String(!collapsed));
    button.setAttribute('aria-label', collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar');
    button.title = collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar';
    const icon = button.querySelector('span'); if (icon) icon.textContent = collapsed ? '»' : '«';
  }
};

window.toggleSavedPanel = function(){
  const body = document.body;
  if (!body) return;
  const hidden = body.classList.toggle('muja-saved-panel-collapsed');
  // Close the legacy cart overlay when the dedicated saved-products rail is hidden.
  if (hidden) {
    document.getElementById('cartSidebar')?.classList.remove('open');
    document.getElementById('cartOverlay')?.classList.remove('open');
  }
  const button = document.getElementById('savedPanelToggle');
  if (button) {
    button.setAttribute('aria-expanded', String(!hidden));
    button.setAttribute('aria-label', hidden ? 'Tampilkan produk tersimpan' : 'Sembunyikan produk tersimpan');
    button.title = hidden ? 'Tampilkan produk tersimpan' : 'Sembunyikan produk tersimpan';
    const icon = button.querySelector('span'); if (icon) icon.textContent = hidden ? '«' : '»';
  }
};

window.toggleAdminSidebar = function(){
  const body = document.body;
  if (!body) return;
  const collapsed = body.classList.toggle('admin-sidebar-collapsed');
  const button = document.getElementById('adminSidebarToggle');
  if (button) {
    button.setAttribute('aria-expanded', String(!collapsed));
    button.setAttribute('aria-label', collapsed ? 'Tampilkan menu admin' : 'Ciutkan menu admin');
    button.title = collapsed ? 'Tampilkan menu admin' : 'Ciutkan menu admin';
    const icon = button.querySelector('span'); if (icon) icon.textContent = collapsed ? '»' : '«';
  }
};

(function(){
  'use strict';
  const ready = (fn) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, {once:true}) : fn();
  ready(() => {
    document.documentElement.classList.add('muja-pro-ui');
    if (document.body) document.body.dataset.mujaUi = 'professional';


    // Match the desktop app-shell on narrow screens: compact icon rails stay visible.
    // These classes affect layout only; they do not touch cart data or application state.
    if (document.body) {
      const isStore = document.body.classList.contains('muja-home-app');
      const isAdmin = !!document.getElementById('mainPanel');
      if (isStore && window.matchMedia('(max-width: 768px)').matches) {
        document.body.classList.add('muja-sidebar-collapsed', 'muja-saved-panel-collapsed');
      }
      if (isAdmin && window.matchMedia('(max-width: 900px)').matches) {
        document.body.classList.add('admin-sidebar-collapsed');
      }
      const syncRailButton = (id, collapsed, collapsedLabel, expandedLabel, collapsedGlyph, expandedGlyph) => {
        const button = document.getElementById(id);
        if (!button) return;
        button.setAttribute('aria-expanded', String(!collapsed));
        button.setAttribute('aria-label', collapsed ? expandedLabel : collapsedLabel);
        button.title = collapsed ? expandedLabel : collapsedLabel;
        const glyph = button.querySelector('span');
        if (glyph) glyph.textContent = collapsed ? collapsedGlyph : expandedGlyph;
      };
      if (isStore) {
        syncRailButton('desktopSidebarToggle', document.body.classList.contains('muja-sidebar-collapsed'), 'Ciutkan sidebar', 'Tampilkan sidebar', '»', '«');
        syncRailButton('savedPanelToggle', document.body.classList.contains('muja-saved-panel-collapsed'), 'Sembunyikan produk tersimpan', 'Tampilkan produk tersimpan', '«', '»');
      }
      if (isAdmin) {
        syncRailButton('adminSidebarToggle', document.body.classList.contains('admin-sidebar-collapsed'), 'Ciutkan menu admin', 'Tampilkan menu admin', '»', '«');
      }
    }

    // Better accessibility without changing handlers.
    document.querySelectorAll('a[target="_blank"]').forEach(a => a.setAttribute('rel','noopener noreferrer'));
    document.querySelectorAll('img').forEach(img => {
      if (!img.hasAttribute('loading')) img.loading = 'lazy';
      if (!img.hasAttribute('decoding')) img.decoding = 'async';
    });

    // Mark the correct bottom-nav item active according to route.
    const path = location.pathname.replace(/\/+$/,'') || '/';
    document.querySelectorAll('.mobile-nav a[href], .bottom-nav a[href], .sidebar-menu a[href]').forEach(a => {
      let href = a.getAttribute('href') || '';
      if (!href || href.startsWith('javascript:') || href.startsWith('#')) return;
      try {
        const p = new URL(href, location.origin).pathname.replace(/\/+$/,'') || '/';
        const active = p === '/' ? path === '/' : path === p || path.startsWith(p + '/');
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
      } catch(_) {}
    });

    // Keep fixed header visually stable when scrolling.
    const header = document.querySelector('.muja-header');
    if (header) {
      const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 8);
      updateHeader();
      addEventListener('scroll', updateHeader, {passive:true});
    }

    // Lightweight online/offline feedback.
    const network = document.createElement('div');
    network.id = 'mujaNetworkStatus';
    network.setAttribute('role','status');
    network.setAttribute('aria-live','polite');
    document.body.appendChild(network);
    const updateNetwork = () => {
      const offline = navigator.onLine === false;
      network.textContent = offline ? 'Koneksi internet terputus' : 'Koneksi kembali online';
      network.classList.toggle('show', offline);
      if (!offline) {
        network.classList.add('show');
        clearTimeout(network._hideTimer);
        network._hideTimer = setTimeout(() => network.classList.remove('show'), 1800);
      }
    };
    addEventListener('offline', updateNetwork);
    addEventListener('online', updateNetwork);
    if (navigator.onLine === false) updateNetwork();

    // Escape closes existing overlays if their native close APIs/classes exist.
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const sideToggle = document.querySelector('#sidebar-toggle');
      if (sideToggle && sideToggle.checked) sideToggle.checked = false;
      const cart = document.querySelector('.cart-sidebar.open');
      if (cart && typeof window.toggleCart === 'function') { try { window.toggleCart(); } catch(_) {} }
      document.querySelectorAll('.modal-overlay.active,.modal.active,.registration-overlay.active').forEach(el => {
        const close = el.querySelector('[data-close],.close-btn,.modal-close,.cart-close');
        if (close) close.click();
      });
    });

    // Prevent accidental horizontal overflow from long values/URLs.
    document.querySelectorAll('td, .info-value, .value, .val').forEach(el => {
      el.style.overflowWrap = el.style.overflowWrap || 'anywhere';
    });
  });
})();
