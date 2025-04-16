// src/alerts/index.js

import { isUserOnMove, isUserEnabled }       from "./userState";
import { isOnTimeout, addToTimeout }        from "./timeoutManager";
import { roiMap, classToRoiTypeMap }        from "./roiMap";
import { getAnnotationBounds }              from "./annotationHelpers";
import { rectanglesOverlap, getPolygonBounds } from "./geometry";
import { activeVoiceMessage }               from "./voice";

/**
 * Call this each video/frame with your YOLO annotations array.
 * It checks if any annotation’s box overlaps the ROI’s box—and
 * if so, triggers voice alert & applies a per‑class cooldown.
 *
 * @param {Array<{ x, y, width, height, class }>} annotations
 */

// flow : annotations -> isUserOnMove -> !isOnTimeout -> isUserEnabled -> rectanglesOverlap -> activeVoiceMessage -> addToTimeout

export function voiceAlertOnFrame(annotations) {
  if (!isUserOnMove()) {
    console.debug("Alerts paused: user not moving.");
    return;
  }
  for (const ann of annotations) {
    const cls     = ann.class;
    const roiType = classToRoiTypeMap[cls];
    if (!roiType)          continue;  // no ROI for this class
    if (isOnTimeout(cls))  continue;  // still cooling down
    if (!isUserEnabled(cls)) continue; // user disabled this class

    // 1) compute annotation’s AABB
    const annBounds = getAnnotationBounds(ann);

    // 2) compute ROI’s AABB
    const roi = roiMap[roiType];
    if (!roi || !roi.points) continue;
    const roiBounds = getPolygonBounds(roi.points);

    // 3) if they overlap → alert + timeout
    if (rectanglesOverlap(annBounds, roiBounds)) {
      activeVoiceMessage(cls);
      addToTimeout(cls);
    }
  }
}
