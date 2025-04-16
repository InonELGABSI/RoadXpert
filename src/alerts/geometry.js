// src/alerts/geometry.js

/**
 * Axis‑aligned rectangle overlap check.
 */
export function rectanglesOverlap(r1, r2) {
    return !(
      r1.right  <= r2.left  ||
      r1.left   >= r2.right ||
      r1.bottom <= r2.top   ||
      r1.top    >= r2.bottom
    );
  }
  
  /**
   * Convert a polygon (array of {x,y}) into its AABB bounds.
   */
  export function getPolygonBounds(points) {
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    return {
      left:   Math.min(...xs),
      right:  Math.max(...xs),
      top:    Math.min(...ys),
      bottom: Math.max(...ys),
    };
  }
  