import { markClassDetected, shouldShowFocus } from "@/alerts/timeoutManager";
import { annotationHitsRoi } from "@/alerts/roiUtils";

/**
 * Dim the entire canvas and "punch holes" over the boxes whose
 * classes are enabled for focus.
 *
 * @param {HTMLCanvasElement} canvasRef
 * @param {Float32Array|Array} boxes_data  length = 4 × N
 * @param {Float32Array|Array} scores_data not used here but kept for symmetry
 * @param {Uint8Array|Array}   classes_data
 * @param {[Number,Number]}    ratios       [xRatio, yRatio]
 * @param {Array<String>}      labels       class names
 * @param {function} isUserEnabledForFocus - function to check if focus is enabled (from context)
 * @param {function} isUserEnabledForRoi - function to check if ROI is enabled (from context)
 * @param {function} isUserEnabledForVoice - function to check if voice is enabled (from context)
 */
export const renderFocus = (
    canvasRef,
    boxes_data,
    _scores_data,
    classes_data,
    ratios,
    labels,
    isUserEnabledForFocus,
    isUserEnabledForRoi,
    isUserEnabledForVoice = null
  ) => {
    const ctx = canvasRef.getContext("2d");
  
    const windows = [];
    
    // First pass: mark all detected classes (this may trigger synchronized alert activation)
    for (let i = 0; i < classes_data.length; ++i) {
      const cls = labels[classes_data[i]];
      
      if (!isUserEnabledForFocus(cls)) continue;
      
      let [y1, x1, y2, x2] = boxes_data.slice(i * 4, i * 4 + 4);
      x1 *= ratios[0];  x2 *= ratios[0];
      y1 *= ratios[1];  y2 *= ratios[1];
      const detRect = { x1, y1, x2, y2 };
      
      if (!annotationHitsRoi(cls, detRect, isUserEnabledForRoi)) continue;
      
      // Mark this class as detected (may activate synchronized alerts)
      markClassDetected(cls, isUserEnabledForVoice, isUserEnabledForFocus);
    }
  
    // Second pass: collect ALL windows that should show focus
    // Check which classes should currently show focus and collect ALL their detections
    for (let i = 0; i < classes_data.length; ++i) {
      const cls = labels[classes_data[i]];
      
      if (!isUserEnabledForFocus(cls)) continue;
      
      // Check if focus should currently be shown for this class
      if (!shouldShowFocus(cls)) continue;
      
      // Get the detection coordinates for this specific detection
      let [y1, x1, y2, x2] = boxes_data.slice(i * 4, i * 4 + 4);
      x1 *= ratios[0];  x2 *= ratios[0];
      y1 *= ratios[1];  y2 *= ratios[1];
      const detRect = { x1, y1, x2, y2 };
      
      if (!annotationHitsRoi(cls, detRect, isUserEnabledForRoi)) continue;
      
      // Add this detection window to the focus windows
      windows.push(detRect);
    }
  
    if (!windows.length) return;
  
    const { width: W, height: H } = ctx.canvas;
  
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
    ctx.fillRect(0, 0, W, H);
  
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,1)";
  
    windows.forEach(({ x1, y1, x2, y2 }) =>
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1)
    );
  
    ctx.restore();
  };