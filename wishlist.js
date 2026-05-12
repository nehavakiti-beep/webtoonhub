/**
 * wishlist.js
 * Manages wishlist state, localStorage persistence, panel rendering,
 * and card/modal button sync.
 *
 * Depends on: data.js, toast.js
 */

import { WEBTOONS }  from './data.js';
import { showToast } from './toast.js';

const STORAGE_KEY = "wh_wish";

// In-memory wishlist (array of webtoon IDs)
let _wishlist = _load();

// ── Private helpers ────────────────────────────────────────────

function _load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function _save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(_wishlist));
}

// ── Public API ─────────────────────────────────────────────────

/** Return a copy of the current wishlist IDs. */
export function getWishlist() {
  return [..._wishlist];
}

/** True if the given webtoon ID is in the wishlist. */
export function isWishlisted(id) {
  return _wishlist.includes(id);
}

/**
 * Toggle a webtoon in/out of the wishlist.
 * Updates localStorage, card button, nav counter, panel, and modal button.
 * @param {number} id
 */
export function toggleWish(id) {
  const webtoon = WEBTOONS.find(w => w.id === id);
  if (!webtoon) return;

  const idx = _wishlist.indexOf(id);
  if (idx === -1) {
    _wishlist.push(id);
    showToast(`Added "${webtoon.title}" to wishlist ♡`);
  } else {
    _wishlist.splice(idx, 1);
    showToast(`Removed "${webtoon.title}" from wishlist`);
  }

  _save();
  _syncCardBtn(id);
  _syncNavCount();
  renderWishlistPanel();
  _syncModalWishBtn(id);
}

/** Open / close the wishlist slide-in panel. */
export function toggleWishlistPanel() {
  document.getElementById("wishlistPanel").classList.toggle("open");
}

/** Re-render the wishlist slide-in panel contents. */
export function renderWishlistPanel() {
  _syncNavCount();
  const container = document.getElementById("wishlistItems");
  if (!container) return;

  if (!_wishlist.length) {
    container.innerHTML = `
      <div class="wishlist-empty">
        <div class="emoji">📚</div>
        <p>Your wishlist is empty.<br>Click ✔ on a webtoon to add it.</p>
      </div>`;
    return;
  }

  container.innerHTML = _wishlist.map(id => {
    const w = WEBTOONS.find(x => x.id === id);
    if (!w) return "";
    return `
      <div class="wish-item" data-open-id="${w.id}">
        <img class="wish-thumb" src="${w.thumb}" alt="${w.title}" loading="lazy"/>
        <div class="wish-info">
          <div class="wish-title">${w.title}</div>
          <div class="wish-genre">${w.genre} • ${w.episodes} eps</div>
        </div>
        <button class="wish-remove" data-remove-id="${w.id}" title="Remove">✕</button>
      </div>`;
  }).join("");

  // Delegate clicks inside the panel
  container.querySelectorAll(".wish-item").forEach(el => {
    el.addEventListener("click", e => {
      const removeBtn = e.target.closest("[data-remove-id]");
      if (removeBtn) {
        e.stopPropagation();
        toggleWish(Number(removeBtn.dataset.removeId));
        return;
      }
      // Open modal — imported lazily to avoid circular dep
      import('./modal.js').then(m => {
        m.openModal(Number(el.dataset.openId));
        toggleWishlistPanel(); // close panel
      });
    });
  });
}

// ── Private sync helpers ───────────────────────────────────────

/** Sync the ✔ button on a webtoon card. */
function _syncCardBtn(id) {
  const btn = document.getElementById(`wb-${id}`);
  if (!btn) return;
  const active = isWishlisted(id);
  btn.classList.toggle("active", active);
  btn.classList.add("bounce");
  setTimeout(() => btn.classList.remove("bounce"), 400);
}

/** Sync the nav counter badge. */
function _syncNavCount() {
  const el = document.getElementById("wCount");
  if (el) el.textContent = _wishlist.length;
}

/** Sync the modal's wishlist button if the current modal matches. */
function _syncModalWishBtn(id) {
  import('./modal.js').then(m => {
    if (m.getCurrentWebtoon()?.id === id) m.updateModalWishBtn();
  });
}
