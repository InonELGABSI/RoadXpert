// src/alerts/timeoutManager.js

// How long (ms) to wait before re-alerting on the same class
const TIMEOUT_MS = 5000;

// Stores next‑allowed timestamps per class
const timeoutMap = {};

/** @returns true if still in cooldown for this class */
export function isOnTimeout(className) {
  const nextAllowed = timeoutMap[className] || 0;
  return Date.now() < nextAllowed;
}

/** Schedule the next allowed alert for this class */
export function addToTimeout(className) {
  timeoutMap[className] = Date.now() + TIMEOUT_MS;
}
