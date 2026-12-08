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
      let account = actions.querySelector('a[href="/akun-saya/"],#userAvatarBtn');
      if (!account) {
        account = document.createElement('a');
        account.className = 'action-btn';
        account.href = '/akun-saya/';
        account.setAttribute('aria-label', 'Akun saya');
        account.title = 'Akun saya';
        account.innerHTML = userIcon;
        actions.appendChild(account);
      }

      // Saved products is a compact header action beside the theme control,
      // never a permanent right-hand rail.
      let savedTrigger = actions.querySelector('#savedPanelToggle,.saved-products-trigger,a[onclick*="toggleCart"]');
      if (savedTrigger && savedTrigger.tagName === 'A') {
        const button = document.createElement('button');
        button.type = 'button';
        savedTrigger.replaceWith(button);
        savedTrigger = button;
      }
      if (!savedTrigger) {
        savedTrigger = document.createElement('button');
        savedTrigger.type = 'button';
      }
      savedTrigger.id = 'savedPanelToggle';
      savedTrigger.classList.remove('workspace-rail-toggle','saved-rail-toggle','muja-cart-shortcut');
      savedTrigger.classList.add('action-btn','saved-products-trigger');
      savedTrigger.removeAttribute('href');
      savedTrigger.removeAttribute('onclick');
      savedTrigger.setAttribute('type', 'button');
      savedTrigger.setAttribute('aria-controls', 'cartSidebar');
      savedTrigger.setAttribute('aria-expanded', 'false');
      savedTrigger.setAttribute('aria-label', 'Buka produk tersimpan');
      savedTrigger.title = 'Produk tersimpan';
      savedTrigger.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.8h12a1 1 0 0 1 1 1V21l-7-4-7 4V4.8a1 1 0 0 1 1-1Z"/><path d="M9 8h6"/></svg><span class="cart-badge" id="cartBadge" aria-label="0 produk tersimpan">0</span>';
      savedTrigger.onclick = function (event) {
        if (event) event.preventDefault();
        if (typeof window.toggleSavedPanel === 'function') window.toggleSavedPanel();
        else if (typeof window.toggleCart === 'function') window.toggleCart();
      };
      // Keep the order: Theme → Saved products → Account.
      actions.insertBefore(savedTrigger, account);

      // Remove legacy floating saved-product shortcuts; the header icon replaces them.
      document.querySelectorAll('.muja-cart-shortcut,.workspace-rail-toggle.saved-rail-toggle').forEach(function (node) {
        if (node !== savedTrigger) node.remove();
      });
    }

    // Ensure every page uses the same saved-products drawer footer.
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

    // Desktop sidebar toggle remains at the edge of the left rail.
    if (sidebar && !document.getElementById('desktopSidebarToggle')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'desktopSidebarToggle';
      button.className = 'workspace-rail-toggle sidebar-rail-toggle';
      button.setAttribute('aria-controls', sidebar.id);
      button.innerHTML = '<span aria-hidden="true">»</span>';
      sidebar.insertAdjacentElement('afterend', button);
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
      const collapsed = body.classList.contains('muja-sidebar-collapsed');
      sidebarButton.setAttribute('aria-expanded', String(!collapsed));
      sidebarButton.setAttribute('aria-label', collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar');
      sidebarButton.title = collapsed ? 'Tampilkan sidebar' : 'Ciutkan sidebar';
      const glyph = sidebarButton.querySelector('span');
      if (glyph) glyph.textContent = collapsed ? '»' : '«';
    }

    // Saved products always opens as a drawer from the header icon.
    window.toggleSavedPanel = function () {
      const panel = document.getElementById('cartSidebar');
      const isOpen = !!(panel && panel.classList.contains('open'));
      if (isOpen) {
        if (typeof window.closeCart === 'function') window.closeCart();
        else {
          panel.classList.remove('open');
          document.getElementById('cartOverlay')?.classList.remove('open');
        }
      } else if (typeof window.toggleCart === 'function') {
        window.toggleCart();
      } else if (panel) {
        panel.classList.add('open');
        document.getElementById('cartOverlay')?.classList.add('open');
      }
      syncSavedTrigger();
    };

    function syncSavedTrigger() {
      const trigger = document.getElementById('savedPanelToggle');
      const open = !!(document.getElementById('cartSidebar') && document.getElementById('cartSidebar').classList.contains('open'));
      if (!trigger) return;
      trigger.setAttribute('aria-expanded', String(open));
      trigger.setAttribute('aria-label', open ? 'Tutup produk tersimpan' : 'Buka produk tersimpan');
      trigger.title = open ? 'Tutup produk tersimpan' : 'Produk tersimpan';
    }

    // The desktop starts with a compact rail; mobile uses the bottom navigation instead.
    body.classList.add('muja-sidebar-collapsed');
    body.classList.remove('muja-saved-panel-collapsed');
    const savedTrigger = document.getElementById('savedPanelToggle');
    if (savedTrigger) savedTrigger.onclick = function (event) {
      if (event) event.preventDefault();
      window.toggleSavedPanel();
    };
    document.addEventListener('click', function (event) {
      if (event.target.closest('.cart-close') || event.target.id === 'cartOverlay') {
        window.setTimeout(syncSavedTrigger, 0);
      }
    });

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

    // The shared Android-style bottom navigation remains available on phones.
    document.querySelectorAll('.mobile-nav').forEach(function (nav) { nav.removeAttribute('aria-hidden'); });
  });
})();
