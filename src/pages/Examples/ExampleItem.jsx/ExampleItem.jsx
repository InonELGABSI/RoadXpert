import React, { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { detectVideo } from "@/utils/detect";
import { Button } from "@/components/ui/button";
import { useAlerts } from "@/hooks/useAlerts.js";

const ExampleItem = ({ id, activeExampleId, setActiveExampleId, name, model, videoSrc }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [modelWorking, setModelWorking] = useState(false);
  const activeDetectionRef = useRef(false);
  const [performanceData, setPerformanceData] = useState({
    fps: 0,
    frame_runtime: 0,
    global_frame_runtime: 0,
  });

  // Get alert functions from context
  const {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    sensitivity,
    voiceModes,
    getEnglishFromClassId
  } = useAlerts();

  // Create alert functions object to pass to detect functions
  const alertFunctions = {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove
  };

  // Start detection if this example is active
  useEffect(() => {
    activeDetectionRef.current = modelWorking;
    if (modelWorking && videoRef.current) {
      videoRef.current.play();
      detectVideo(
        videoRef.current,
        model,
        canvasRef.current,
        activeDetectionRef,
        setPerformanceData,
        alertFunctions,
        sensitivity,
        null, // maxFps
        voiceModes,
        getEnglishFromClassId
      );
    }
  }, [modelWorking, model]);

  // If another example becomes active, this one turns off
  useEffect(() => {
    if (activeExampleId !== id && modelWorking) {
      setModelWorking(false);
    }
  }, [activeExampleId, id, modelWorking]);

  const handleSwitchChange = (checked) => {
    if (checked) {
      // Activate this example and deactivate others
      setActiveExampleId(id);
      setModelWorking(true);
    } else {
      // Deactivate this example
      setActiveExampleId(null);
      setModelWorking(false);
    }
  };

  const handleVideoClick = () => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  return (
    <>
      <div className="flex items-center justify-between p-2">
        <div className="text-xl">{name}</div>
        <Switch
          id="default"
          checked={modelWorking}
          onCheckedChange={(checked) => handleSwitchChange(checked)}
        />
      </div>
      <div className="relative mb-12">
        <div>
          <video
            muted
            playsInline
            webkit-playsinline="true"
            style={{
              width: "100%",
              height: "auto",
              objectFit: "cover",
              borderRadius: "8px",
            }}
            ref={videoRef}
            src={videoSrc + '#t=0.0001'}
            onClick={handleVideoClick}
            onEnded={() => {
              setModelWorking(false);
              if (activeExampleId === id) {
                setActiveExampleId(null);
              }
            }}
          />
          <canvas
            ref={canvasRef}
            width={model.inputShape[1]}
            height={model.inputShape[2]}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              borderRadius: "8px",
            }}
          />
        </div>
      </div>
      {modelWorking && (
        <div className="p-4 border rounded-md bg-background">
          <div className="flex justify-between mt-2">
            <span className="text-sm font-medium text-muted-foreground">FPS:</span>
            <span className="text-sm text-muted-foreground">{performanceData.fps}</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm font-medium text-muted-foreground">Frame Runtime:</span>
            <span className="text-sm text-muted-foreground">{performanceData.frame_runtime} ms</span>
          </div>
        </div>
      )}
      {performanceData.global_frame_runtime > 0 && !modelWorking && (
        <div className="p-4 border rounded-md bg-background">
          <div className="flex justify-between mt-2">
            <span className="text-sm font-medium text-muted-foreground">Mean FPS:</span>
            <span className="text-sm text-muted-foreground">{(1000/performanceData.global_frame_runtime).toFixed(2)}</span>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm font-medium text-muted-foreground">Mean Frame Runtime:</span>
            <span className="text-sm text-muted-foreground">{performanceData.global_frame_runtime} ms</span>
          </div>
        </div>
      )}
    </>
  );
};

export default ExampleItem;
