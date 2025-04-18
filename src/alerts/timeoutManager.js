// ─────────────────────────────────────────────────────────────
// src/alerts/timeoutManager.js
// ─────────────────────────────────────────────────────────────

/**
 * We track last‑alert timestamps by (alertType, className) pair.
 * Key format:  `${type}|${cls}`  →  epoch ms
 *
 * Example keys:
 *   "voice|מכונית"
 *   "focus|מכונית"
 */
const LAST_TIME = new Map();

/* Per‑type cool‑downs (ms).  Tweak as you like. */
const TIMEOUT_MS = {
  voice: 10000,
  focus: 10000,
};

/**
 * Check whether an alert of <type> for <cls> is still cooling down.
 * @param {string} cls        e.g. "מכונית"
 * @param {"voice"|"focus"} type
 * @returns {boolean}         true → still on timeout, skip alert
 */
export function isOnTimeout(cls, type) {
  const key   = `${type}|${cls}`;
  const last  = LAST_TIME.get(key) || 0;
  const limit = TIMEOUT_MS[type] ?? 0;          // default 0 ms if unknown type
  return Date.now() - last < limit;
}

/**
 * Start (or reset) the timeout for this (cls,type) pair.
 * Call right after you actually trigger the alert.
 * @param {string} cls
 * @param {"voice"|"focus"} type
 */
export function setTimeoutNow(cls, type) {
  LAST_TIME.set(`${type}|${cls}`, Date.now());
}

/**
 * Optional helpers — clear all or per pair.
 */
export function clearTimeoutFor(cls, type) {
  LAST_TIME.delete(`${type}|${cls}`);
}

export function clearAllTimeouts() {
  LAST_TIME.clear();
}
