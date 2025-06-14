import { activeVoiceMessage } from "../alerts/activeVoiceMessage";
import {
  isOnTimeout,
  setTimeoutNow,
  markClassDetected,
  shouldPlayVoice,
} from "@/alerts/timeoutManager";
import { annotationHitsRoi } from "@/alerts/roiUtils";

// Mapping from English model names to Hebrew names for voice messages
const englishToHebrewMap = {
  person: "בן אדם",
  car: "מכונית",
  bicycle: "אופניים",
  motorcycle: "אופנוע",
  bus: "אוטובוס",
  truck: "משאית",
  "traffic light red": "רמזור אדום",
  "traffic light green": "רמזור ירוק",
  "traffic light na": "רמזור לא זמין",
  pothole: "בור",
};

/**
 * Speak class‑specific or ROI‑fallback alerts.
 * Signature kept identical to renderBoxes / renderFocus so you can
 * call all three helpers with the same arguments.
 *
 * @param {HTMLCanvasElement} _canvasRef   not needed for voice
 * @param {Array|Float32Array} _boxes_data not needed here
 * @param {Array|Float32Array} _scores_data
 * @param {Array|Uint8Array}   classes_data
 * @param {[number,number]}    _ratios
 * @param {Array<string>}      labels
 * @param {function} isUserEnabledForVoice - function to check if voice is enabled (from context)
 * @param {function} isUserEnabledForRoi - function to check if ROI is enabled (from context)
 * @param {function} isUserEnabledForFocus - function to check if focus is enabled (from context)
 * @param {Object} voiceModes - voice modes configuration object
 * @param {function} getEnglishFromClassId - function to get English name from class ID
 */
export function renderVoiceMessage(
  _canvasRef,
  boxes_data,
  _scores_data,
  classes_data,
  ratios,
  labels,
  isUserEnabledForVoice,
  isUserEnabledForRoi,
  isUserEnabledForFocus = null,
  voiceModes = {},
  getEnglishFromClassId = null
) {
  if (!window.speechSynthesis) return;

  // First pass: mark all detected classes for synchronization
  for (let i = 0; i < classes_data.length; ++i) {
    const cls = labels[classes_data[i]]; // English name from model
    if (!isUserEnabledForVoice(cls)) continue;

    /* Scale this detection to canvas space */
    let [y1, x1, y2, x2] = boxes_data.slice(i * 4, i * 4 + 4);
    x1 *= ratios[0];
    x2 *= ratios[0];
    y1 *= ratios[1];
    y2 *= ratios[1];
    const box = { x1, y1, x2, y2 };

    if (!annotationHitsRoi(cls, box, isUserEnabledForRoi)) continue;

    // Check if focus is also enabled for this class
    const focusEnabled = isUserEnabledForFocus
      ? isUserEnabledForFocus(cls)
      : false;

    if (focusEnabled) {
      // If both voice and focus are enabled, use synchronized system
      markClassDetected(cls, isUserEnabledForVoice, isUserEnabledForFocus);

      // Check if voice should play now (synchronized timing)
      if (shouldPlayVoice(cls)) {
        // Convert English class name to Hebrew for voice message lookup
        const hebrewName = englishToHebrewMap[cls] || cls;
        activeVoiceMessage(hebrewName, voiceModes, getEnglishFromClassId);
        // console.log(`🔊 Playing voice for: ${cls} → ${hebrewName}`);
      }
    } else {
      // If only voice is enabled, use traditional timeout system
      if (isOnTimeout(cls, "voice")) continue;

      // Convert English class name to Hebrew for voice message lookup
      const hebrewName = englishToHebrewMap[cls] || cls;
      activeVoiceMessage(hebrewName, voiceModes, getEnglishFromClassId);
      // console.log(`🔊 Playing voice for: ${cls} → ${hebrewName}`);
      setTimeoutNow(cls, "voice");
    }
  }
}
