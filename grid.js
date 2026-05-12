/**
 * grid.js
 * Filters the webtoon catalogue and renders the card grid.
 *
 * Depends on: data.js, genres.js (lazy), wishlist.js, modal.js
 */

import { WEBTOONS }      from './data.js';
import { isWishlisted, toggleWish } from './wishlist.js';
import { openModal }     from './modal.js';

let _searchTerm = "";

// ── Public API ─────────────────────────────────────────────────

/** Update the search term and re-render. */
export function setSearchTerm(term) {
  _searchTerm = term.trim().toLowerCase();
  renderGrid();
}

/** Get the current search term. */
export function getSearchTerm() {
  return _searchTerm;
}

/**
 * Filter webtoons by active genre + search term, then render cards.
 * Called by genres.js and search.js whenever state changes.
 */
export function renderGrid() {
  // Import genre lazily to avoid a circular dependency
  import('./genres.js').then(({ getActiveGenre }) => {
    const activeGenre = getActiveGenre();
    let filtered = WEBTOONS;

    // Genre filter
    if (activeGenre !== "All") {
      filtered = filtered.filter(w => w.genre === activeGenre);
    }

    // Search filter
    if (_searchTerm) {
      filtered = filtered.filter(w =>
        w.title.toLowerCase().includes(_searchTerm)  ||
        w.author.toLowerCase().includes(_searchTerm) ||
        w.genre.toLowerCase().includes(_searchTerm)
      );
    }

    _paint(filtered, activeGenre);
  });
}

// ── Private helpers ────────────────────────────────────────────

/**
 * Inject card HTML into the DOM and wire up event listeners.
 * @param {object[]} webtoons  – filtered list
 * @param {string}   genre     – active genre label (for section heading)
 */
function _paint(webtoons, genre) {
  const grid    = document.getElementById("grid");
  const noRes   = document.getElementById("noResults");
  const heading = document.getElementById("sectionTitle");
  const count   = document.getElementById("resultCount");

  heading.textContent = genre === "All" ? "All Webtoons" : `${genre} Webtoons`;
  count.textContent   = `${webtoons.length} title${webtoons.length !== 1 ? "s" : ""}`;

  if (!webtoons.length) {
    grid.innerHTML = "";
    noRes.style.display = "block";
    return;
  }

  noRes.style.display = "none";

  grid.innerHTML = webtoons.map((w, i) => `
    <div class="card" data-id="${w.id}" style="animation-delay:${i * 0.06}s">
      <div style="position:relative;overflow:hidden">
        <img class="card-thumb" src="${w.cover}" alt="${w.title}" loading="lazy"/>
        <div class="card-overlay"></div>
        <span class="genre-tag">${w.genre}</span>
        <button
          class="wish-btn ${isWishlisted(w.id) ? "active" : ""}"
          id="wb-${w.id}"
          data-wish-id="${w.id}"
          title="${isWishlisted(w.id) ? "Remove from wishlist" : "Add to wishlist"}">
          ✔
        </button>
      </div>
      <div class="card-body">
        <div class="card-title">${w.title}</div>
        <div class="card-author">by ${w.author}</div>
        <div class="card-meta">
          <span>
            <span class="stars">${"★".repeat(Math.round(w.rating))}</span>
            <span class="rating">${w.rating.toFixed(1)}</span>
          </span>
          <span class="ep-count">${w.episodes} eps</span>
        </div>
      </div>
    </div>
  `).join("");

  // Wire events via delegation on the grid element
  grid.querySelectorAll(".card").forEach(card => {
    // Open modal on card click
    card.addEventListener("click", () => openModal(Number(card.dataset.id)));

    // Wishlist button — stop propagation so the card click doesn't also fire
    const wishBtn = card.querySelector("[data-wish-id]");
    if (wishBtn) {
      wishBtn.addEventListener("click", e => {
        e.stopPropagation();
        toggleWish(Number(wishBtn.dataset.wishId));
      });
    }
  });
}
