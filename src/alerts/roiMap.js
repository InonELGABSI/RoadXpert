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
  // Hebrew names (from yolov11n_web_model/labels.json)
  "בן אדם": "pathway",
  "מכונית": "pathway", 
  "אופניים": "pathway",
  "אופנוע": "pathway",
  "אוטובוס": "pathway",
  "משאית": "pathway",
  "רמזור אדום": "topScreen",
  "רמזור ירוק": "topScreen",
  "רמזור לא זמין": "topScreen",
  "בור": "pathway",
  
  // English names (from roadxpert_x1_1_web_model/labels.json)
  "person": "pathway",
  "car": "pathway",
  "bicycle": "pathway", 
  "motorcycle": "pathway",
  "bus": "pathway",
  "truck": "pathway",
  "traffic light red": "topScreen",
  "traffic light green": "topScreen",
  "traffic light na": "topScreen",
  "pothole": "pathway",
};
