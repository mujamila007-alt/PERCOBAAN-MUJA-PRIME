/* MUJA PRIME unified page shell — UI only, no API/backend changes. */
(function () {
  'use strict';
  const ready = (fn) => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', fn, { once: true })
    : fn();

  const userIcon = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  const moonIcon = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.8 8.8 0 1 0 20.5 14.5Z"/></svg>';
  const sunIcon = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>';

  ready(function () {
    const body = document.body;
    if (!body) return;
    body.classList.add('muja-unified-app');

    const sidebar = document.querySelector('.muja-sidebar');
    if (sidebar && !sidebar.id) sidebar.id = 'mujaDesktopSidebar';

    // Add a shared search field to pages whose existing header has no search.
    const header = document.querySelector('.muja-header');
    const headerWrapper = header && header.querySelector('.header-wrapper');
    if (headerWrapper && !headerWrapper.querySelector('#searchBarDesktop') && !headerWrapper.querySelector('.muja-global-search')) {
      const form = document.createElement('form');
      form.className = 'muja-global-search';
      form.id = 'mujaUnifiedSearch';
      form.setAttribute('role', 'search');
      form.setAttribute('aria-label', 'Cari produk Muja Prime');
      form.innerHTML = '<input type="search" name="q" autocomplete="off" placeholder="Cari produk..." aria-label="Cari produk"><button type="submit" aria-label="Cari"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span>Cari</span></button>';
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const input = form.querySelector('input');
        const value = (input && input.value || '').trim();
        const target = '/semua-produk/' + (value ? '?q=' + encodeURIComponent(value) : '');
        window.location.href = target;
      });
      const actions = headerWrapper.querySelector('.header-actions');
      if (actions) headerWrapper.insertBefore(form, actions);
      else headerWrapper.appendChild(form);
    }

    // Keep the same utility actions in the shared header on every tab.
    if (headerWrapper) {
      let actions = headerWrapper.querySelector('.header-actions');
      if (!actions) {
        actions = document.createElement('div');
        actions.className = 'header-actions';
        headerWrapper.appendChild(actions);
      }
      if (!actions.querySelector('#themeToggleDesktop')) {
        const theme = document.createElement('button');
        theme.type = 'button';
        theme.id = 'themeToggleDesktop';
        theme.className = 'theme-toggle';
        theme.title = 'Ganti tema';
        theme.setAttribute('aria-label', 'Ganti tema');
        theme.innerHTML = body.classList.contains('light-mode') ? sunIcon : moonIcon;
        theme.addEventListener('click', function () {
          if (typeof window.toggleTheme === 'function') window.toggleTheme();
          else body.classList.toggle('light-mode');
          theme.innerHTML = body.classList.contains('light-mode') ? sunIcon : moonIcon;
        });
        actions.appendChild(theme);
      }
      if (!actions.querySelector('a[href="/akun-saya/"],#userAvatarBtn')) {
        const account = document.createElement('a');
        account.className = 'action-btn';
        account.href = '/akun-saya/';
        account.setAttribute('aria-label', 'Akun saya');
        account.title = 'Akun saya';
        account.innerHTML = userIcon;
        actions.appendChild(account);
      }
    }

    // Ensure every page uses the same saved-products rail footer.
    const cartPanel = document.getElementById('cartSidebar');
    if (cartPanel && !cartPanel.querySelector('.cart-rail-footer')) {
      const footer = document.createElement('div');
      footer.className = 'cart-rail-footer';
      footer.innerHTML = '<a href="/semua-produk/">Jelajahi Produk <span aria-hidden="true">→</span></a>';
      cartPanel.appendChild(footer);
    }

    // Highlight the active destination consistently in the sidebar.
    const path = (window.location.pathname.replace(/\/+$/, '') || '/');
    const productRoutes = ['/detail-produk.html', '/list-produk.html', '/list-produk-2.html'];
    document.querySelectorAll('.sidebar-menu a[href]').forEach(function (link) {
      let href = link.getAttribute('href') || '';
      let target;
      try { target = new URL(href, window.location.origin).pathname.replace(/\/+$/, '') || '/'; }
      catch (_) { return; }
      const active = (target === path) ||
        (target === '/' && path === '/') ||
        (target === '/semua-produk' && productRoutes.includes(path));
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    // Add the two NEXABOT-style rail controls if a page did not already contain them.
    if (sidebar && !document.getElementById('desktopSidebarToggle')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'desktopSidebarToggle';
      button.className = 'workspace-rail-toggle sidebar-rail-toggle';
      button.setAttribute('aria-controls', sidebar.id);
      button.innerHTML = '<span aria-hidden="true">«</span>';
      sidebar.insertAdjacentElement('afterend', button);
    }
    if (!document.getElementById('savedPanelToggle')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'savedPanelToggle';
      button.className = 'workspace-rail-toggle saved-rail-toggle';
      button.setAttribute('aria-controls', 'cartSidebar');
      button.innerHTML = '<span aria-hidden="true">»</span>';
      document.body.appendChild(button);
    }

    const sidebarButton = document.getElementById('desktopSidebarToggle');
    if (sidebarButton) {
      sidebarButton.onclick = function () {
        if (typeof window.toggleDesktopSidebar === 'function') window.toggleDesktopSidebar();
        else body.classList.toggle('muja-sidebar-collapsed');
        const collapsed = body.classList.contains('muja-sidebar-collapsed');
        sidebarButton.setAttribute('aria-expanded', String(!collapsed));
        sidebarButton.setAttribute('aria-label', collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar');
        sidebarButton.title = collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar';
        const glyph = sidebarButton.querySelector('span');
        if (glyph) glyph.textContent = collapsed ? '»' : '«';
      };
    }

    // Large screens keep the saved-products panel as a permanent right rail.
    // Tablet/phone open it as a drawer, reusing the existing cart implementation.
    window.toggleSavedPanel = function () {
      const wide = window.matchMedia('(min-width: 1440px)').matches;
      const button = document.getElementById('savedPanelToggle');
      if (wide) {
        body.classList.toggle('muja-saved-panel-collapsed');
        const hidden = body.classList.contains('muja-saved-panel-collapsed');
        if (hidden && typeof window.closeCart === 'function') window.closeCart();
        if (button) {
          button.setAttribute('aria-expanded', String(!hidden));
          button.setAttribute('aria-label', hidden ? 'Tampilkan produk tersimpan' : 'Sembunyikan produk tersimpan');
          button.title = hidden ? 'Tampilkan produk tersimpan' : 'Sembunyikan produk tersimpan';
          const glyph = button.querySelector('span');
          if (glyph) glyph.textContent = hidden ? '«' : '»';
        }
      } else {
        const panel = document.getElementById('cartSidebar');
        const isOpen = !!(panel && panel.classList.contains('open'));
        if (isOpen && typeof window.closeCart === 'function') window.closeCart();
        else if (typeof window.toggleCart === 'function') window.toggleCart();
        const open = !!(document.getElementById('cartSidebar') && document.getElementById('cartSidebar').classList.contains('open'));
        if (button) {
          button.setAttribute('aria-expanded', String(open));
          button.setAttribute('aria-label', open ? 'Tutup produk tersimpan' : 'Buka produk tersimpan');
          button.title = open ? 'Tutup produk tersimpan' : 'Buka produk tersimpan';
          const glyph = button.querySelector('span');
          if (glyph) glyph.textContent = open ? '×' : '»';
        }
      }
    };
    const savedButton = document.getElementById('savedPanelToggle');
    if (savedButton) {
      savedButton.onclick = window.toggleSavedPanel;
      const wide = window.matchMedia('(min-width: 1440px)').matches;
      const hidden = body.classList.contains('muja-saved-panel-collapsed');
      savedButton.setAttribute('aria-expanded', String(wide && !hidden));
      savedButton.setAttribute('aria-label', wide ? (hidden ? 'Tampilkan produk tersimpan' : 'Sembunyikan produk tersimpan') : 'Buka produk tersimpan');
      savedButton.title = savedButton.getAttribute('aria-label');
      const glyph = savedButton.querySelector('span');
      if (glyph) glyph.textContent = wide && !hidden ? '«' : '»';
    }

    // On phones, default to the compact icon rail, just like the desktop compact mode.
    if (window.matchMedia('(max-width: 768px)').matches) {
      body.classList.add('muja-sidebar-collapsed', 'muja-saved-panel-collapsed');
    }

    // Make the new header search work on all pages without changing product APIs.
    const params = new URLSearchParams(window.location.search);
    const query = (params.get('q') || '').trim().toLowerCase();
    if (query && document.getElementById('productGrid')) {
      const grid = document.getElementById('productGrid');
      const count = document.getElementById('productCount');
      const applyFilter = function () {
        const cards = Array.from(grid.querySelectorAll('.product-card'));
        if (!cards.length) return;
        let visible = 0;
        cards.forEach(function (card) {
          const match = card.textContent.toLowerCase().includes(query);
          card.style.display = match ? '' : 'none';
          if (match) visible++;
        });
        if (count) count.textContent = visible + ' Produk';
        let empty = grid.querySelector('.muja-search-empty');
        if (!visible) {
          if (!empty) {
            empty = document.createElement('div');
            empty.className = 'muja-search-empty grid-placeholder';
            empty.textContent = 'Produk tidak ditemukan untuk pencarian ini.';
            grid.appendChild(empty);
          }
        } else if (empty) empty.remove();
      };
      const observer = new MutationObserver(applyFilter);
      observer.observe(grid, { childList: true, subtree: true });
      applyFilter();
      const searchInput = document.querySelector('.muja-global-search input');
      if (searchInput) searchInput.value = params.get('q') || '';
    }

    // Keep the saved-products rail button state synchronized if a drawer is closed elsewhere.
    document.addEventListener('click', function (event) {
      if (event.target.closest('.cart-close') || event.target.id === 'cartOverlay') {
        const button = document.getElementById('savedPanelToggle');
        if (button && window.innerWidth < 1440) {
          button.setAttribute('aria-expanded', 'false');
          button.setAttribute('aria-label', 'Buka produk tersimpan');
          const glyph = button.querySelector('span');
          if (glyph) glyph.textContent = '»';
        }
      }
    });

    // Hide old mobile bottom navigation: the left rail is the single navigation system.
    document.querySelectorAll('.mobile-nav').forEach(function (nav) { nav.setAttribute('aria-hidden', 'true'); });
  });
})();
