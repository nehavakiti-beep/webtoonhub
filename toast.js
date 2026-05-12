/**
 * toast.js
 * Lightweight toast notification module.
 * Usage: import { showToast } from './toast.js';
 */

let _timer = null;

/**
 * Display a short-lived toast message at the bottom of the screen.
 * @param {string} message
 * @param {number} [duration=2500] ms before auto-hide
 */
export function showToast(message, duration = 2500) {
  const el = document.getElementById("toast");
  if (!el) return;

  el.textContent = message;
  el.classList.add("show");

  clearTimeout(_timer);
  _timer = setTimeout(() => el.classList.remove("show"), duration);
}
