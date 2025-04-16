// src/alerts/annotationHelpers.js

/**
 * From a YOLO annotation { x, y, width, height },
 * return its bounding‑box for overlap testing.
 */
export function getAnnotationBounds({ x, y, width, height }) {
    return {
      left:   x,
      right:  x + width,
      top:    y,
      bottom: y + height,
    };
  }
  