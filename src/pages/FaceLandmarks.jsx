import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";
import * as faceLandmarksDetection from "@tensorflow-models/face-landmarks-detection";
// import "@tensorflow/tfjs";

const FaceLandmarks = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        const loadedModel = await faceLandmarksDetection.load;
        setModel(loadedModel);
      } catch (error) {
        console.error(
          "Error loading the face landmarks detection model:",
          error
        );
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    const detect = async () => {
      if (
        webcamRef.current &&
        webcamRef.current.video.readyState === 4 &&
        model
      ) {
        const video = webcamRef.current.video;
        const videoWidth = video.videoWidth;
        const videoHeight = video.videoHeight;

        canvasRef.current.width = videoWidth;
        canvasRef.current.height = videoHeight;

        const predictions = await model.estimateFaces({
          input: video,
          returnTensors: false,
          flipHorizontal: false,
        });

        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, videoWidth, videoHeight);

        if (predictions.length > 0) {
          predictions.forEach((prediction) => {
            const start = prediction.boundingBox.topLeft;
            const end = prediction.boundingBox.bottomRight;
            const size = [end[0] - start[0], end[1] - start[1]];

            ctx.strokeStyle = "blue";
            ctx.lineWidth = 2;
            ctx.strokeRect(start[0], start[1], size[0], size[1]);

            prediction.scaledMesh.forEach(([x, y]) => {
              ctx.beginPath();
              ctx.arc(x, y, 2, 0, 2 * Math.PI);
              ctx.fillStyle = "red";
              ctx.fill();
            });
          });
        }
      }
    };

    const interval = setInterval(() => {
      detect();
    }, 100);

    return () => clearInterval(interval);
  }, [model]);

  return (
    <div>
      <Webcam ref={webcamRef} style={{ position: "absolute", zIndex: 1 }} />
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          zIndex: 2,
          width: "100%",
          height: "100%",
        }}
      />
    </div>
  );
};

export default FaceLandmarks;
