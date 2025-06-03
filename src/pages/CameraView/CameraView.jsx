import BikeAnimation from "@/components/BikeAnimation/BikeAnimation";
import { AuroraBackground } from "@/components/ui/aurora-background";
import WebcamDialog from "@/components/WebcamDialog/WebcamDialog";
import WelcomePopup from "@/components/WelcomePopup/WelcomePopup";
import useLoadModel from "@/hooks/useLoadModel";
import { detectVideo } from "@/utils/detect";
import { useAlerts } from "@/hooks/useAlerts.js";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";

const CameraView = () => {
  const { model, loading } = useLoadModel("roadxpert_x1");
  const navigate = useNavigate();

  // Get alert functions from context
  const {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    sensitivity,
    roiVisibility
  } = useAlerts();

  // Create alert functions object to pass to detect functions
  const alertFunctions = {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    roiVisibility
  };

  // references
  const cameraRef = useRef(null);
  const canvasRef = useRef(null);
  // ref לשליטה בלולאת הזיהוי – כאן אנחנו מניחים שהזיהוי תמיד פעיל
  const detectionActiveRef = useRef(true);

  useEffect(() => {
    console.group('📊 CameraView Model Status Update');
    console.log('Loading state:', loading.loading);
    console.log('Loading progress:', (loading.progress * 100).toFixed(1) + '%');
    console.log('Model ready:', !!model.net);
    console.log('Model name:', model.name);
    console.log('Model input shape:', model.inputShape);
    console.groupEnd();
  }, [loading.loading, loading.progress, model.net]);

  return (
    <div className="h-full px-[10px] relative flex flex-col justify-center items-center">
      <WelcomePopup />
      {loading.loading ? (
        <AuroraBackground>
          <div className="flex items-center justify-center h-full">
            <div className="flex items-center justify-center w-screen h-screen">
              <BikeAnimation />
            </div>
          </div>
        </AuroraBackground>
      ) : (
        <>
          <div className="content">
            {/* Camera Canvas
            <video
              autoPlay
              muted
              playsInline
              webkit-playsinline="true"
              style={{
                width: "100%",
                height: "auto",
                objectFit: "cover",
                pointerEvents: "none",
              }}
              ref={cameraRef}
              onPlay={() =>
                detectVideo(
                  cameraRef.current,
                  model,
                  canvasRef.current,
                  detectionActiveRef,
                  null,
                  alertFunctions
                )
              }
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
              }}
            /> */}
          </div>

          <WebcamDialog
            cameraRef={cameraRef}
            model={model}
            canvasRef={canvasRef}
          />
        </>
      )}
    </div>
  );
};

export default CameraView;
