import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Webcam } from "@/utils/webcam";
import { detectVideo } from "@/utils/detect";
import TopBar from "./TopBar/TopBar";
import ButtomBar from "./BottomBar/BottomBar";

const WebcamDialog = ({ cameraRef, model, canvasRef }) => {
  const [open, setOpen] = useState(true);
  const webcam = new Webcam();
  const WebcamRef = React.useRef(null);
  const detectionActiveRef = useRef(true);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (cameraRef.current) {
          webcam.open(cameraRef.current);
        }
      }, 100); // עיכוב של 100ms - אפשר להתנסות בערכים שונים
      return () => clearTimeout(timer);
    } else {
      if (cameraRef.current) {
        webcam.close(cameraRef.current);
      }
    }
  }, [open, cameraRef, webcam]);

  return (
    <div className="flex flex-col w-screen h-[100dvh]">
      {/* Top bar fills space */}
      <TopBar />

      {/* Middle: dynamic height, centered */}
      <div className="flex items-center justify-center flex-none">
        <div className="relative">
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
                detectionActiveRef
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

      {/* Bottom bar fills remaining space */}
      <ButtomBar />
    </div>
  );
};

export default WebcamDialog;
