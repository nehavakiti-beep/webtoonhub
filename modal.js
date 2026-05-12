/**
 * modal.js
 * Handles the detail modal: open, close, episode list rendering,
 * and keeping the wishlist button in sync.
 *
 * Depends on: data.js, wishlist.js, toast.js
 */

import { WEBTOONS }            from './data.js';
import { isWishlisted, toggleWish } from './wishlist.js';
import { showToast }           from './toast.js';

let _current = null; // currently displayed webtoon object

// ── Public API ─────────────────────────────────────────────────

/** The webtoon whose modal is currently open (or null). */
export function getCurrentWebtoon() {
  return _current;
}

/**
 * Open the detail modal for a webtoon by ID.
 * @param {number} id
 */
export function openModal(id) {
  const w = WEBTOONS.find(x => x.id === id);
  if (!w) return;
  _current = w;

  // Hero images
  document.getElementById("modalCover").src  = w.cover;
  document.getElementById("modalThumb").src  = w.thumb;

  // Header info
  document.getElementById("modalGenre").textContent  = w.genre;
  document.getElementById("modalTitle").textContent  = w.title;
  document.getElementById("modalAuthor").textContent = `by ${w.author}`;

  // Stats
  document.getElementById("mRating").textContent = `${w.rating.toFixed(1)} ★`;
  document.getElementById("mEps").textContent    = w.episodes;
  document.getElementById("mViews").textContent  = w.views;
  document.getElementById("mStatus").textContent = w.status;

  // Synopsis
  document.getElementById("mDesc").textContent = w.desc;

  // Read button
  document.getElementById("mReadBtn").textContent = "▶ Start Reading — Ep. 1";

  // Episode list
  _renderEpisodes(w);

  // Wishlist button state
  updateModalWishBtn();

  // Show modal
  document.getElementById("modalBg").classList.add("show");
  document.body.style.overflow = "hidden";
}

/** Close the modal (called by overlay-click or close button). */
export function closeModal() {
  document.getElementById("modalBg").classList.remove("show");
  document.body.style.overflow = "";
  _current = null;
}

/** Refresh the wishlist button label/colour to match current state. */
export function updateModalWishBtn() {
  const btn = document.getElementById("mWishBtn");
  if (!btn || !_current) return;

  const inList = isWishlisted(_current.id);
  btn.textContent    = inList ? "✔ In Wishlist" : "♡ Add to Wishlist";
  btn.style.color    = inList ? "var(--wishlist-active)" : "";
  btn.style.borderColor = inList ? "var(--wishlist-active)" : "";
}

// ── Initialise event listeners ────────────────────────────────

export function initModal() {
  // Close on backdrop click
  document.getElementById("modalBg").addEventListener("click", e => {
    if (e.target === document.getElementById("modalBg")) closeModal();
  });

  // Close button
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);

  // Wishlist button
  document.getElementById("mWishBtn").addEventListener("click", () => {
    if (_current) toggleWish(_current.id);
  });

  // Read button — just a toast for demo purposes
  document.getElementById("mReadBtn").addEventListener("click", () => {
    if (_current) showToast(`Opening ${_current.title} – Episode 1…`);
  });
}

// ── Private helpers ────────────────────────────────────────────

/**
 * Render the episode list inside the modal.
 * @param {object} webtoon
 */
function _renderEpisodes(webtoon) {
  const list = document.getElementById("mEpList");
  list.innerHTML = webtoon.eps.map((title, i) => `
    <div class="ep-item" data-ep="${i + 1}">
      <span class="ep-num">Ep. ${i + 1}</span>
      <span class="ep-title">${title}</span>
      <span class="ep-date">${_epDate(webtoon.episodes, i)}</span>
      ${i < 3
        ? '<span class="ep-free">FREE</span>'
        : '<span class="ep-locked">🔒</span>'}
    </div>
  `).join("");

  // Episode click → toast
  list.querySelectorAll(".ep-item").forEach(el => {
    el.addEventListener("click", () =>
      showToast(`Opening ${webtoon.title} – Episode ${el.dataset.ep}…`)
    );
  });
}

/**
 * Generate a plausible publish date for an episode.
 * @param {number} totalEps  – total episode count for the webtoon
 * @param {number} idx       – zero-based episode index
 */
function _epDate(totalEps, idx) {
  const daysAgo = (totalEps - idx) * 7;
  const date    = new Date(Date.now() - daysAgo * 86_400_000);
  return date.toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}
