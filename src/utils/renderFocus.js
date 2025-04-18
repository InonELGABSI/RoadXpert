import { isOnTimeout, setTimeoutNow } from "@/alerts/timeoutManager";
import { isUserEnabledForFocus, isUserEnabledForRoi } from "../alerts/userState";
import { annotationHitsRoi } from "@/alerts/roiUtils";
import { roiMap, classToRoiTypeMap }    from "@/alerts/roiMap";

/**
 * Axis‑aligned rectangle overlap test.
 */
function rectanglesOverlap(a, b) {
    return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
  }

/**
 * Dim the entire canvas and “punch holes” over the boxes whose
 * classes are enabled for focus.
 *
 * @param {HTMLCanvasElement} canvasRef
 * @param {Float32Array|Array} boxes_data  length = 4 × N
 * @param {Float32Array|Array} scores_data not used here but kept for symmetry
 * @param {Uint8Array|Array}   classes_data
 * @param {[Number,Number]}    ratios       [xRatio, yRatio]
 * @param {Array<String>}      labels       class names
 */
export const renderFocus = (
    canvasRef,
    boxes_data,
    _scores_data,
    classes_data,
    ratios,
    labels
  ) => {
    const ctx = canvasRef.getContext("2d");
  
    /* 1️⃣ collect detections that should create windows */
    const windows   = [];        // [{x1,y1,x2,y2}]
    const coolDowns = new Set(); // classes to arm timeout for
  
    for (let i = 0; i < classes_data.length; ++i) {
      const cls = labels[classes_data[i]];
  
      if (!isUserEnabledForFocus(cls) || isOnTimeout(cls, "focus")) continue;
  
      // scale detection box
      let [y1, x1, y2, x2] = boxes_data.slice(i * 4, i * 4 + 4);
      x1 *= ratios[0];  x2 *= ratios[0];
      y1 *= ratios[1];  y2 *= ratios[1];
      const detRect = { x1, y1, x2, y2 };
  
      if (!annotationHitsRoi(cls, detRect)) continue;
  
      windows.push(detRect);
      coolDowns.add(cls);
    }
  
    /* 2️⃣ nothing?  just return */
    if (!windows.length) return;
  
    const { width: W, height: H } = ctx.canvas;
  
    /* 3️⃣ paint veil, then carve */
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, W, H);
  
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,1)";
  
    windows.forEach(({ x1, y1, x2, y2 }) =>
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1)
    );
  
    ctx.restore();
  
    /* 4️⃣ arm timeout once per class */
    coolDowns.forEach((cls) => setTimeoutNow(cls, "focus"));
  };