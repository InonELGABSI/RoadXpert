import { voiceAlert } from './annotationManager';
import { isUserOnMove, isUserEnabled } from './userStateManager';
import { classToRoiTypeMap } from './roiManager';
import { addToTimeout, isOnTimeout } from './timeoutManager';

export function voiceAlertOnFrame(annotations) {
  if (!isUserOnMove()) {
    console.debug("Alerts paused: user not moving.");
    return;
  }

  for (const ann of annotations) {
    const cls = ann.class;
    const roiType = classToRoiTypeMap[cls];
    if (!roiType) continue;                  // no ROI assigned
    if (isOnTimeout(cls)) continue;          // still in cooldown
    if (!isUserEnabled(cls)) continue;       // user disabled this class

    voiceAlert(cls, ann);
    addToTimeout(cls);                      // start cooldown
  }
}
