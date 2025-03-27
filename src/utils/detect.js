import * as tf from "@tensorflow/tfjs";
import { renderBoxes } from "./renderBox";
// הסר את הייבוא הסטטי של labels
// import labels from "./labels.json";

// פונקציה לטעינת התוויות כפי שהוגדרה למעלה
const loadedLabelsCache = {};

const getLabels = async (modelName) => {
  if (!loadedLabelsCache[modelName]) {
    const url = `/${modelName}_web_model/labels.json`;
    loadedLabelsCache[modelName] = await fetch(url).then((res) => res.json());
  }
  return loadedLabelsCache[modelName];
};

/**
 * Preprocess image / frame before forwarded into the model
 * @param {HTMLVideoElement|HTMLImageElement} source
 * @param {Number} modelWidth
 * @param {Number} modelHeight
 * @returns input tensor, xRatio and yRatio
 */
const preprocess = (source, modelWidth, modelHeight) => {
  let xRatio, yRatio;

  const input = tf.tidy(() => {
    const img = tf.browser.fromPixels(source);
    const [h, w] = img.shape.slice(0, 2);
    const maxSize = Math.max(w, h);
    const imgPadded = img.pad([
      [0, maxSize - h],
      [0, maxSize - w],
      [0, 0],
    ]);

    xRatio = maxSize / w;
    yRatio = maxSize / h;

    return tf.image
      .resizeBilinear(imgPadded, [modelWidth, modelHeight])
      .div(255.0)
      .expandDims(0);
  });

  return [input, xRatio, yRatio];
};

/**
 * Function run inference and do detection from source.
 * @param {HTMLImageElement|HTMLVideoElement} source
 * @param {tf.GraphModel} model loaded YOLOv8 tensorflow.js model
 * @param {HTMLCanvasElement} canvasRef canvas reference
 * @param {VoidFunction} callback function to run after detection process
 */
export const detect = async (source, model, canvasRef, callback = () => {}) => {
  // טוענים את התוויות בהתאם לשם המודל
  const labels = await getLabels(model.name);
  const numClass = labels.length;

  const [modelWidth, modelHeight] = model.inputShape.slice(1, 3);

  tf.engine().startScope();
  const [input, xRatio, yRatio] = preprocess(source, modelWidth, modelHeight);

  // מדידת ביצועים
  const inferenceStartTime = performance.now();
  const res = model.net.execute(input);
  await res.data();
  const inferenceEndTime = performance.now();
  const inferenceTime = inferenceEndTime - inferenceStartTime;
  console.log(`Inference runtime: ${inferenceTime.toFixed(2)} ms`);
  console.log(`TensorFlow.js backend (processor): ${tf.getBackend()}`);

  const transRes = res.transpose([0, 2, 1]);
  const boxes = tf.tidy(() => {
    const w = transRes.slice([0, 0, 2], [-1, -1, 1]);
    const h = transRes.slice([0, 0, 3], [-1, -1, 1]);
    const x1 = tf.sub(transRes.slice([0, 0, 0], [-1, -1, 1]), tf.div(w, 2));
    const y1 = tf.sub(transRes.slice([0, 0, 1], [-1, -1, 1]), tf.div(h, 2));
    return tf
      .concat([y1, x1, tf.add(y1, h), tf.add(x1, w)], 2)
      .squeeze();
  });

  const [scores, classes] = tf.tidy(() => {
    const rawScores = transRes
      .slice([0, 0, 4], [-1, -1, numClass])
      .squeeze(0);
    return [rawScores.max(1), rawScores.argMax(1)];
  });

  const nms = await tf.image.nonMaxSuppressionAsync(
    boxes,
    scores,
    500,
    0.45,
    0.2
  );

  const boxes_data = boxes.gather(nms, 0).dataSync();
  const scores_data = scores.gather(nms, 0).dataSync();
  const classes_data = classes.gather(nms, 0).dataSync();

  // מעבירים את התוויות לפונקציה renderBoxes
  renderBoxes(
    canvasRef,
    boxes_data,
    scores_data,
    classes_data,
    [xRatio, yRatio],
    labels
  );
  tf.dispose([res, transRes, boxes, scores, classes, nms]);

  callback();
  tf.engine().endScope();
};

/**
 * Function to detect video from every source.
 * @param {HTMLVideoElement} vidSource video source
 * @param {tf.GraphModel} model loaded YOLOv8 tensorflow.js model
 * @param {HTMLCanvasElement} canvasRef canvas reference
 */
export const detectVideo = (vidSource, model, canvasRef, activeRef) => {
  let lastFrameTime = performance.now();

  const detectFrame = async () => {
    // בדיקה אם המודל לא מופעל – אם כן, מנקים את הקנבס ומפסיקים
    if (!activeRef.current) {
      const ctx = canvasRef.getContext("2d");
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    if (vidSource.videoWidth === 0 && vidSource.srcObject === null) {
      const ctx = canvasRef.getContext("2d");
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    const currentTime = performance.now();
    const delta = currentTime - lastFrameTime;
    const fps = 1000 / delta;
    lastFrameTime = currentTime;
    console.log(`FPS: ${fps.toFixed(2)}`);

    // הפעלת הזיהוי על הפריים הנוכחי, ובהמשך ממשיכים בלולאה
    detect(vidSource, model, canvasRef, () => {
      requestAnimationFrame(detectFrame);
    });
  };

  detectFrame();
};

