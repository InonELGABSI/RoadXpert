import React, { useState, useEffect, useRef } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl"; // set backend to webgl
import Loader from "@/components/ui/Loader/loader";
import ButtonHandler from "@/components/ui/btn-handler";
import { detect, detectVideo } from "@/utils/detect";
import "./Home.css";
import { SelectModel } from "@/components/ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import WebcamDialog from "@/components/WebcamDialog/WebcamDialog";

const Home = () => {
  const [loading, setLoading] = useState({ loading: true, progress: 0 }); // loading state
  const [model, setModel] = useState({
    net: null,
    inputShape: [1, 0, 0, 3],
    name: "yolov11n",
  }); // init model & input shape

  // references
  const imageRef = useRef(null);
  const videoRef = useRef(null);
  const cameraRef = useRef(null);
  const canvasRef = useRef(null);

  // model configs
  const modelName = model.name;

  useEffect(() => {
    tf.ready().then(async () => {
      const yolo = await tf.loadGraphModel(
        `${window.location.href}/${modelName}_web_model/model.json`,
        {
          onProgress: (fractions) => {
            setLoading({ loading: true, progress: fractions }); // set loading fractions
          },
        }
      ); // load model

      // warming up model
      const dummyInput = tf.ones(yolo.inputs[0].shape);
      const warmupResults = yolo.execute(dummyInput);

      setLoading({ loading: false, progress: 1 });
      setModel({
        net: yolo,
        inputShape: yolo.inputs[0].shape,
        name: modelName,
      });

      tf.dispose([warmupResults, dummyInput]); // cleanup memory
    });
  }, [model.name]);

  if (loading.loading)
    return (
      <Loader>Loading model... {(loading.progress * 100).toFixed(2)}%</Loader>
    );

  return (
    <div className="h-full px-[10px] relative flex flex-col justify-center items-center">
      <div className="mx-auto text-center">
        <div className="mt-4 text-4xl tracking-in-contract-bck">RoadXpert</div>
        <p className="text-lg">Ride Safe, Drive Safe, Stay Safe. </p>
        <div className="flex flex-col items-center gap-3 my-8">
          <p className="text-xl">Select Model:</p>
          <SelectModel model={model} setModel={setModel} />
        </div>
      </div>

      <div className="content">
        {/* Upload Image Canvas */}
        <img
          src="#"
          ref={imageRef}
          onLoad={() => detect(imageRef.current, model, canvasRef.current)}
        />
        {/* Upload Video Canvas */}
        <video
          autoPlay
          muted
          playsInline
          webkit-playsinline="true"
          // Ensure the video fills the container without user interaction:
          style={{
            width: "100%",
            height: "auto",
            objectFit: "cover",
            pointerEvents: "none", // disables touch interactions (controls)
          }}
          ref={videoRef}
          onPlay={() => detectVideo(videoRef.current, model, canvasRef.current)}
        />
        {/* Camera Canvas */}
        <video
          autoPlay
          muted
          playsInline
          webkit-playsinline="true"
          // Ensure the video fills the container without user interaction:
          style={{
            width: "100%",
            height: "auto",
            objectFit: "cover",
            pointerEvents: "none", // disables touch interactions (controls)
          }}
          ref={cameraRef}
          onPlay={() =>
            detectVideo(cameraRef.current, model, canvasRef.current)
          }
        />

        <canvas
          ref={canvasRef}
          width={model.inputShape[1]}
          height={model.inputShape[2]}
          // Overlay the canvas on top of the video:
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Buttons */}
      <div className="mt-10">
        <ButtonHandler
          imageRef={imageRef}
          videoRef={videoRef}
          cameraRef={cameraRef}
          model={model}
          canvasRef={canvasRef}
        />
      </div>
    </div>
  );
};

export default Home;
