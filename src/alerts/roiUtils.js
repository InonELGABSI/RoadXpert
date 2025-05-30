import { roiMap, classToRoiTypeMap } from "./roiMap";

export function rectanglesOverlap(a, b) {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
}

/**
 * @param {string} cls   — detection class name
 * @param {{x1:number,y1:number,x2:number,y2:number}} box — canvas‑space rect
 * @param {function} isUserEnabledForRoi - function to check if ROI is enabled (from context)
 * @returns {boolean}  true if the box touches / overlaps the ROI for that class
 */
export function annotationHitsRoi(cls, box, isUserEnabledForRoi) {
  if (!isUserEnabledForRoi(cls)) return true; 
  const roiKey = classToRoiTypeMap[cls];
  const roi    = roiMap[roiKey];
  if (!roi) return true; 

  return rectanglesOverlap(box, roi.bounds);
}
