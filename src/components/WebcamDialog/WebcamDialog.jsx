import React, { useState, useEffect, useRef } from "react";
import { Webcam } from "@/utils/webcam";
import { detectVideo } from "@/utils/detect";
import { useAlerts } from "@/hooks/useAlerts.js";
import { useRuntime } from "@/contexts/RuntimeContext";
import TopBar from "./TopBar/TopBar";
import ButtomBar from "./BottomBar/BottomBar";
import * as tf from "@tensorflow/tfjs";

const WebcamDialog = ({ cameraRef, model, canvasRef }) => {
  const [open, setOpen] = useState(true);
  const webcam = new Webcam();
  const WebcamRef = useRef(null);
  const detectionActiveRef = useRef(true);
  const { runtime } = useRuntime(); // Get runtime context

  // Get alert functions from context
  const {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    sensitivity
  } = useAlerts();

  // Create alert functions object to pass to detect functions
  const alertFunctions = {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove
  };

  // Function to restart detection
  const restartDetection = () => {
    if (cameraRef.current && !cameraRef.current.paused && !cameraRef.current.ended) {
      console.log('📷 Restarting webcam detection');
      detectVideo(
        cameraRef.current,
        model,
        WebcamRef.current,
        detectionActiveRef,
        null,
        alertFunctions,
        sensitivity
      );
    }
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (cameraRef.current) {
          webcam.open(cameraRef.current);
        }
      }, 100);
      return () => clearTimeout(timer);
    } else {
      if (cameraRef.current) {
        webcam.close(cameraRef.current);
      }
    }
  }, [open, cameraRef, webcam]);

  // Restart detection when model/runtime changes
  useEffect(() => {
    if (model.net && open) {
      console.log(`🎯 Webcam model ready with runtime: ${runtime}`);
      console.log(`🧠 Model name: ${model.name}`);
      console.log(`📐 Model input shape: [${model.inputShape.join(', ')}]`);
      
      // Longer delay to ensure backend switch is fully complete
      setTimeout(() => {
        console.log(`🔄 Starting webcam detection restart with ${tf.getBackend()} backend`);
        restartDetection();
      }, 200);
    }
  }, [model.net, runtime, open]);

  return (
    <div className="flex flex-col w-screen h-[100dvh]">
      <TopBar />

      <div className="flex items-center justify-center flex-none">
        <div className="relative inline-flex overflow-hidden p-[2px] ">
          <span
            className="absolute inset-[-1000%] animate-[spin_20s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f6,#06b6d4,#3b82f6)] blur-md opacity-60"
            style={{ zIndex: 0 }}
          />

          <div className="relative z-10  overflow-hidden bg-[#00000099] backdrop-blur-md">
            <video
              autoPlay
              muted
              playsInline
              webkit-playsinline="true"
              ref={cameraRef}
              onPlay={() =>
                detectVideo(
                  cameraRef.current,
                  model,
                  WebcamRef.current,
                  detectionActiveRef,
                  null,
                  alertFunctions,
                  sensitivity
                )
              }
              style={{
                width: "100%",
                height: "auto",
                objectFit: "cover",
                pointerEvents: "none",
              }}
            />
            <canvas
              ref={WebcamRef}
              width={model.inputShape[1]}
              height={model.inputShape[2]}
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
        </div>
      </div>

      <ButtomBar />
    </div>
  );
};

export default WebcamDialog;
