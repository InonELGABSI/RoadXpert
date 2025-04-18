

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



const boxSet   = new Set(boxClasses);
const focusSet = new Set(focusClasses);
const voiceSet = new Set(voiceClasses);



export const isUserEnabledForBox   = (cls) => boxSet.has(cls);
export const isUserEnabledForFocus = (cls) => focusSet.has(cls);
export const isUserEnabledForVoice = (cls) => voiceSet.has(cls);
export const isUserEnabledForRoi = (cls) => true;
export const isUserOnMove        = () => true;
