/**
 * genres.js
 * Renders the genre filter bar and manages the active genre state.
 * Notifies grid.js whenever the selection changes.
 *
 * Depends on: data.js, grid.js
 */

import { GENRES }     from './data.js';
import { renderGrid } from './grid.js';

let _active = "All";

// ── Public API ─────────────────────────────────────────────────

/** Currently active genre string. */
export function getActiveGenre() {
  return _active;
}

/** Render the full genre filter bar into #genresWrap. */
export function renderGenres() {
  const wrap = document.getElementById("genresWrap");
  if (!wrap) return;

  wrap.innerHTML = GENRES.map(g => `
    <button
      class="genre-btn ${g === _active ? "active" : ""}"
      data-genre="${g}">
      ${g}
    </button>
  `).join("");

  // Single delegated click listener
  wrap.querySelectorAll(".genre-btn").forEach(btn => {
    btn.addEventListener("click", () => _setGenre(btn.dataset.genre));
  });
}

// ── Private helpers ────────────────────────────────────────────

function _setGenre(genre) {
  _active = genre;
  renderGenres();   // re-render buttons to update .active class
  renderGrid();     // refresh the webtoon grid
}
