// ─────────────────────────────────────────────────────────────
// src/alerts/userState.js
// ─────────────────────────────────────────────────────────────

/**
 * 1) EDIT THESE ARRAYS to enable / disable per feature.
 *    (Leave a class name commented out or remove it to disable.)
 */

/* Bounding‑box overlay (renderBoxes) */
const boxClasses = [
  "בן אדם",
  "מכונית",
  "אופניים",
  "אופנוע",
  "אוטובוס",
  "משאית",
  "רמזור",
  "תמרור עצור",
];

/* Dim‑background focus window (renderFocus) */
const focusClasses = [
  "בן אדם",
  "מכונית",
  // "אופניים",
  // "אופנוע",
  // "אוטובוס",
  // "משאית",
  // "רמזור",
  // "תמרור עצור",
];

/* Spoken alerts (renderVoiceMessage) */
const voiceClasses = [
  "בן אדם",
  "מכונית",
  // "אופניים",
  // "אופנוע",
  // "אוטובוס",
  // "משאית",
  // "רמזור",
  // "תמרור עצור",
];


/**
 * 2) BUILD SETS → O(1) look‑ups.
 */
const boxSet   = new Set(boxClasses);
const focusSet = new Set(focusClasses);
const voiceSet = new Set(voiceClasses);


/**
 * 3) PUBLIC QUERY FUNCTIONS (constant‑time).
 */
export const isUserEnabledForBox   = (cls) => boxSet.has(cls);
export const isUserEnabledForFocus = (cls) => focusSet.has(cls);
export const isUserEnabledForVoice = (cls) => voiceSet.has(cls);



/**
 * 5) OTHER STUBS (same behaviour you had before).
 *    Replace with real implementations as needed.
 */
export const isUserEnabledForRoi = (cls) => true;
export const isUserOnMove        = () => true;
