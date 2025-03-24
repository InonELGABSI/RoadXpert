// App.js
import React, { useState, useRef, useEffect } from 'react';
import * as ort from 'onnxruntime-web';

// Updated WASM configuration to match Vite's path structure
ort.env.wasm.proxy = false;
ort.env.wasm.wasmPaths = {
  'ort-wasm-simd-threaded.jsep.wasm': '/node_modules/.vite/deps/ort-wasm-simd-threaded.jsep.wasm',
  'ort-wasm-simd.wasm': '/node_modules/.vite/deps/ort-wasm-simd.wasm',
  'ort-wasm-threaded.wasm': '/node_modules/.vite/deps/ort-wasm-threaded.wasm',
  'ort-wasm.wasm': '/node_modules/.vite/deps/ort-wasm.wasm'
};

const classNames = { 0: 'stop', 1: 'go', 2: 'warning' };
const classColors = { 0: 'red', 1: 'green', 2: 'yellow' };

/**
 * Resize image with letterbox padding to a fixed size.
 * Returns an offscreen canvas and letterbox parameters.
 */
function letterboxImage(image, newWidth = 640, newHeight = 640) {
  const canvas = document.createElement('canvas');
  canvas.width = newWidth;
  canvas.height = newHeight;
  const ctx = canvas.getContext('2d');

  const imgWidth = image.width;
  const imgHeight = image.height;
  const scale = Math.min(newWidth / imgWidth, newHeight / imgHeight);
  const newUnpadWidth = Math.round(imgWidth * scale);
  const newUnpadHeight = Math.round(imgHeight * scale);
  const dw = newWidth - newUnpadWidth;
  const dh = newHeight - newUnpadHeight;
  const left = Math.round(dw / 2);
  const top = Math.round(dh / 2);

  // Debug prints
  console.log(`Letterbox: original (${imgWidth}x${imgHeight}), resized (${newUnpadWidth}x${newUnpadHeight}), pad (left: ${left}, top: ${top}), scale: ${scale}`);

  // Fill background and draw resized image.
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, newWidth, newHeight);
  ctx.drawImage(image, 0, 0, imgWidth, imgHeight, left, top, newUnpadWidth, newUnpadHeight);
  return { canvas, scale, pad: { left, top } };
}

/**
 * Convert canvas to a tensor with shape [1, 3, H, W] in BGR order.
 */
function canvasToTensor(canvas) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height).data;
  const size = width * height;
  const tensorData = new Float32Array(size * 3);
  for (let i = 0; i < size; i++) {
    const r = imageData[i * 4];
    const g = imageData[i * 4 + 1];
    const b = imageData[i * 4 + 2];
    // Order: B, G, R.
    tensorData[i] = b;
    tensorData[i + size] = g;
    tensorData[i + 2 * size] = r;
  }
  return new ort.Tensor('float32', tensorData, [1, 3, height, width]);
}

/**
 * Compute Intersection-over-Union for two boxes.
 */
function computeIoU(boxA, boxB) {
  const xA = Math.max(boxA.x1, boxB.x1);
  const yA = Math.max(boxA.y1, boxB.y1);
  const xB = Math.min(boxA.x2, boxB.x2);
  const yB = Math.min(boxA.y2, boxB.y2);
  const interArea = Math.max(0, xB - xA + 1) * Math.max(0, yB - yA + 1);
  const boxAArea = (boxA.x2 - boxA.x1 + 1) * (boxA.y2 - boxA.y1 + 1);
  const boxBArea = (boxB.x2 - boxB.x1 + 1) * (boxB.y2 - boxB.y1 + 1);
  return interArea / (boxAArea + boxBArea - interArea);
}

/**
 * Simple Non-Maximum Suppression.
 */
function nonMaxSuppression(detections, iouThreshold = 0.45) {
  detections.sort((a, b) => b.score - a.score);
  const filtered = [];
  while (detections.length) {
    const det = detections.shift();
    filtered.push(det);
    detections = detections.filter(d => computeIoU(det, d) < iouThreshold);
  }
  return filtered;
}

function Model() {
  const [session, setSession] = useState(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [detections, setDetections] = useState([]);
  const canvasRef = useRef(null);

  // Load the ONNX model from the public folder.
  useEffect(() => {
    async function loadModel() {
      try {
        console.log("Loading ONNX model...");
        const session = await ort.InferenceSession.create('/model.onnx');
        setSession(session);
        console.log("ONNX model loaded successfully.");
      } catch (err) {
        console.error("Error loading model:", err);
      }
    }
    loadModel();
  }, []);

  // Handle file input change.
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file || !session) {
      console.error("No file selected or model not loaded.");
      return;
    }
    console.log(`Processing file: ${file.name}`);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        console.log("Image loaded:", img.width, img.height);
        // Preprocess: apply letterbox.
        const { canvas, scale, pad } = letterboxImage(img, 640, 640);
        const inputTensor = canvasToTensor(canvas);
        console.log("Input tensor shape:", inputTensor.dims);

        // Run inference.
        const feeds = { images: inputTensor };
        try {
          console.log("Running inference...");
          const results = await session.run(feeds);
          console.log("Inference results:", results);
          const outputKey = Object.keys(results)[0];
          const outputTensor = results[outputKey];
          if (!outputTensor) {
            console.error("Output tensor undefined. Check model output name.");
            return;
          }
          console.log("Output tensor shape:", outputTensor.dims);

          // Process detections.
          const rawData = outputTensor.data;
          const numDetections = outputTensor.dims[2]; // Expected: 8400
          console.log("Number of candidate detections:", numDetections);
          const confThreshold = 0.2;
          const detected = [];
          for (let i = 0; i < numDetections; i++) {
            const x_center = rawData[0 * numDetections + i];
            const y_center = rawData[1 * numDetections + i];
            const w = rawData[2 * numDetections + i];
            const h = rawData[3 * numDetections + i];
            const objConf = rawData[4 * numDetections + i];
            const clsConf = rawData[5 * numDetections + i];
            const cls = rawData[6 * numDetections + i];
            const score = objConf * clsConf;
            if (score > confThreshold) {
              const x1 = x_center - w / 2;
              const y1 = y_center - h / 2;
              const x2 = x_center + w / 2;
              const y2 = y_center + h / 2;
              detected.push({ x1, y1, x2, y2, score, cls });
            }
          }
          console.log("Detections before NMS:", detected.length);
          const finalDetections = nonMaxSuppression(detected, 0.45);
          console.log("Detections after NMS:", finalDetections.length);
          if (finalDetections.length > 0) {
            console.log("Sample detection:", finalDetections[0]);
          }
          setDetections(finalDetections);
          // Save the image source for canvas drawing.
          setImageSrc(e.target.result);
        } catch (err) {
          console.error("Error during inference:", err);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Draw image and detections on canvas.
  useEffect(() => {
    if (!imageSrc) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      // Clear canvas and draw the image.
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      // Draw each detection.
      detections.forEach(det => {
        const color = classColors[Math.round(det.cls)] || 'white';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(det.x1, det.y1, det.x2 - det.x1, det.y2 - det.y1);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '16px Arial';
        const label = `${classNames[Math.round(det.cls)] || 'unknown'} ${det.score.toFixed(2)}`;
        ctx.fillText(label, det.x1, det.y1 - 5);
      });
    };
    img.src = imageSrc;
  }, [imageSrc, detections]);

  return (
    <div style={{ textAlign: 'center', padding: 20 }}>
      <h2>ONNX Model Detection in React</h2>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      <br /><br />
      <canvas ref={canvasRef} width={640} height={640} style={{ border: '1px solid black' }} />
    </div>
  );
}

export default Model;
