import { classToRoiTypeMap } from "./roiMap";

export const classMessageMap = {
  "בן אדם":      "Warning: person detected!",
  "מכונית":     "Warning: vehicle detected!",
  "אופניים":    "Warning: bicycle detected!",
  "אופנוע":      "Warning: motorcycle detected!",
  "אוטובוס":     "Warning: bus detected!",
  "משאית":       "Warning: truck detected!",
  "רמזור":       "Warning: traffic light ahead!",
  "תמרור עצור":  "Warning: stop sign ahead!",
};

const roiMessageMap = {
  topScreen: "Warning: object detected up ahead!",
  pathway:   "Caution: obstacle on your path!",
};
  
export function activeVoiceMessage(cls) {
  if (cls in classMessageMap) {
    return speak(classMessageMap[cls]);
  }

  const roiType = classToRoiTypeMap[cls];
  if (roiType in roiMessageMap) {
    return speak(roiMessageMap[roiType]);
  }

  return speak(`Alert: detected ${cls}`);
}

function speak(text) {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } else {
    alert(text);
  }
}
  