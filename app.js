/**
 * app.js  ·  Entry point
 * ──────────────────────────────────────────────────────────────
 * Module dependency graph:
 *
 *   app.js
 *   ├── data.js          (pure data, no deps)
 *   ├── toast.js         (UI utility, no deps)
 *   ├── wishlist.js      → data, toast, modal (lazy)
 *   ├── modal.js         → data, wishlist, toast
 *   ├── genres.js        → data, grid
 *   ├── grid.js          → data, wishlist, modal, genres (lazy)
 *   └── search.js        → grid
 */

import { renderGenres }         from './genres.js';
import { renderGrid }           from './grid.js';
import { initSearch }           from './search.js';
import { initModal }            from './modal.js';
import { renderWishlistPanel, toggleWishlistPanel } from './wishlist.js';

/**
 * Bootstrap the WebtoonHub application.
 * All DOM queries happen after DOMContentLoaded so modules can be
 * imported at the top level without timing issues.
 */
function boot() {
  // 1. Genre filter bar
  renderGenres();

  // 2. Initial full webtoon grid
  renderGrid();

  // 3. Search bar listeners
  initSearch();

  // 4. Modal listeners (backdrop, close btn, wish & read btns)
  initModal();

  // 5. Wishlist panel (initial render + nav toggle)
  renderWishlistPanel();

  document.getElementById("wishlistToggleBtn")
    ?.addEventListener("click", toggleWishlistPanel);

  document.getElementById("wishlistCloseBtn")
    ?.addEventListener("click", toggleWishlistPanel);

  console.info("✅ WebtoonHub booted");
}

// Run after the DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
