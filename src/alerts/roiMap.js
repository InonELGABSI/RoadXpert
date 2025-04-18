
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
};

for (const roi of Object.values(roiMap)) {
  const xs = roi.points.map(p => p.x);
  const ys = roi.points.map(p => p.y);
  roi.bounds = {
    x1: Math.min(...xs),
    y1: Math.min(...ys),
    x2: Math.max(...xs),
    y2: Math.max(...ys),
  };
}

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
