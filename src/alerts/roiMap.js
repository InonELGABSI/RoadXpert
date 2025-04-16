// src/alerts/roiMap.js

/**
 * Define ROIs as polygons. Each ROI is an object with a "points" array
 * of {x,y} corners.
 */
export const roiMap = {
  topScreen: {
    points: [
      { x: 0, y: 0 },
      { x: 640, y: 0 },
      { x: 640, y: 200 },
      { x: 0, y: 200 },
    ],
  },
  pathway: {
    points: [
      { x: 200, y: 400 },
      { x: 440, y: 400 },
      { x: 640, y: 640 },
      { x: 0, y: 640 },
    ],
  },
  // …add more ROI shapes here
};

/**
 * Map each detection class name to one of the ROI keys above.
 */
export const classToRoiTypeMap = {
  "בן אדם": "pathway",
  "מכונית": "pathway",
  "אופניים": "pathway",
  "אופנוע": "pathway",
  "אוטובוס": "pathway",
  "משאית": "pathway",
  "רמזור": "topScreen",
  "תמרור עצור": "topScreen"
};
