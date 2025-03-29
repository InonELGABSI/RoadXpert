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
  if (source.paused || source.onended) {
    callback();
    return;
  }

  tf.engine().startScope();
  try {
    const labels = await getLabels(model.name);
    const numClass = labels.length;

    const [modelWidth, modelHeight] = model.inputShape.slice(1, 3);
    const [input, xRatio, yRatio] = preprocess(source, modelWidth, modelHeight);

    // const inferenceStartTime = performance.now();
    const res = model.net.execute(input);
    await res.data();
    // const inferenceEndTime = performance.now();
    // console.log(`Inference runtime: ${(inferenceEndTime - inferenceStartTime).toFixed(2)} ms`);
    // console.log(`TensorFlow.js backend (processor): ${tf.getBackend()}`);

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

    // Access data before disposing tensors
    const boxes_data = boxes.gather(nms, 0).dataSync();
    const scores_data = scores.gather(nms, 0).dataSync();
    const classes_data = classes.gather(nms, 0).dataSync();

    // Render boxes on the canvas
    renderBoxes(
      canvasRef,
      boxes_data,
      scores_data,
      classes_data,
      [xRatio, yRatio],
      labels
    );

    // Dispose tensors after data is accessed
    tf.dispose([res, transRes, boxes, scores, classes, nms]);
  } catch (error) {
    console.error("Error during detection:", error);
  } finally {
    callback();
    tf.engine().endScope();
  }
};


/**
 * Function to detect video from every source.
 * @param {HTMLVideoElement} vidSource video source
 * @param {tf.GraphModel} model loaded YOLOv8 tensorflow.js model
 * @param {HTMLCanvasElement} canvasRef canvas reference
 */
export const detectVideo = (vidSource, model, canvasRef, activeRef, setPerformanceData = null) => {
  let lastFrameTime = performance.now();
  let frameCount = 0; // Count frames to average over
  let runtimeSum = 0; // Sum the delta times for the current batch

  // Global accumulators for all processed frames
  let totalFrameCount = 0;
  let totalRuntimeSum = 0;

  const detectFrame = async () => {
    // If detection is inactive, update the global_frame_runtime once and stop.
    if (!activeRef.current) {
      if (setPerformanceData && totalFrameCount > 0) {
        const globalMeanFrameRuntime = totalRuntimeSum / totalFrameCount;
        setPerformanceData((prev) => ({
          ...prev,
          global_frame_runtime: globalMeanFrameRuntime.toFixed(2),
        }));
      }
      const ctx = canvasRef.getContext("2d");
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    if (vidSource.videoWidth === 0 && vidSource.srcObject === null) {
      const ctx = canvasRef.getContext("2d");
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    // Calculate delta time for the current frame
    const currentTime = performance.now();
    const delta = currentTime - lastFrameTime;
    lastFrameTime = currentTime;

    // Accumulate frame runtime for both batch and global averages
    frameCount++;
    runtimeSum += delta;
    totalFrameCount++;
    totalRuntimeSum += delta;

    // Update performance data every 5 frames (batch average)
    if (frameCount === 5 && setPerformanceData) {
      const meanFrameRuntime = runtimeSum / frameCount;
      const meanFPS = 1000 / meanFrameRuntime;

      setPerformanceData((prev) => ({
        ...prev,
        fps: meanFPS.toFixed(2),
        frame_runtime: meanFrameRuntime.toFixed(2),
      }));

      // Reset counters for the next batch of frames
      frameCount = 0;
      runtimeSum = 0;
    }

    // Process detection on the current frame and continue the loop
    detect(vidSource, model, canvasRef, () => {
      requestAnimationFrame(detectFrame);
    });
  };

  detectFrame();
};

