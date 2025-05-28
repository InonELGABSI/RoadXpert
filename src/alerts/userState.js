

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



export const isUserEnabledForBox   = (cls) => true;
export const isUserEnabledForFocus = (cls) => true;
export const isUserEnabledForVoice = (cls) => true;
export const isUserEnabledForRoi = (cls) => true;
export const isUserOnMove        = () => true;
