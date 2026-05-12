/**
 * search.js
 * Wires the search input and button to the grid module.
 *
 * Depends on: grid.js
 */

import { setSearchTerm } from './grid.js';

/**
 * Attach event listeners to the search input and button.
 * Call once during app initialisation.
 */
export function initSearch() {
  const input = document.getElementById("searchInput");
  const btn   = document.getElementById("searchBtn");

  if (!input || !btn) return;

  // Live filtering while typing
  input.addEventListener("input", () => setSearchTerm(input.value));

  // Also trigger on Enter key
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") setSearchTerm(input.value);
  });

  // Search button click
  btn.addEventListener("click", () => setSearchTerm(input.value));
}
