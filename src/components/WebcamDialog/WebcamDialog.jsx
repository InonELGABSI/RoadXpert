import React, { useState, useEffect, useRef } from "react";
import { Webcam } from "@/utils/webcam";
import { detectVideo } from "@/utils/detect";
import { useAlerts } from "@/hooks/useAlerts.js";
import { useRuntime } from "@/contexts/RuntimeContext";
import { useLocation } from "@/contexts/LocationContext";
import TopBar from "./TopBar/TopBar";
import ButtomBar from "./BottomBar/BottomBar";
import * as tf from "@tensorflow/tfjs";

const WebcamDialog = ({ cameraRef, model, canvasRef }) => {
  const [open, setOpen] = useState(true);
  const [cameraViewMode, setCameraViewMode] = useState('contain'); // 'contain' or 'cover'
  const webcam = new Webcam();
  const WebcamRef = useRef(null);
  const detectionActiveRef = useRef(true);
  const { runtime } = useRuntime(); // Get runtime context
  const { isMovementTrackingEnabled, isUserOnMove } = useLocation(); // Get movement state

  // Get alert functions from context
  const {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    sensitivity,
    roiVisibility,
    voiceModes,
    getClassIdFromName
  } = useAlerts();
  
  // Mobile detection for FPS limiting
  const isTouchDevice = () => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  };

  // Get current performance level and FPS limit
  const getCurrentFpsLimit = () => {
    try {
      const savedPerformanceLevel = localStorage.getItem('modelPerformanceLevel') || 'normal';
      
      // Performance levels mapping (matching AlertManagement.jsx)
      const performanceLevels = {
        unlimited: { runtime: 'webgl', maxFps: null },
        amazing: { runtime: 'webgl', maxFps: 10 }, // Always 10 FPS for Amazing mode
        normal: { runtime: 'wasm', maxFps: null }
      };
      
      const currentLevel = performanceLevels[savedPerformanceLevel];
      const maxFps = currentLevel?.maxFps;
      
      return maxFps;
    } catch (error) {
      console.warn('Error getting FPS limit:', error);
      return null;
    }
  };

  // Create alert functions object to pass to detect functions
  const alertFunctions = {
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    roiVisibility
  };

  // Function to restart detection
  const restartDetection = () => {
    if (cameraRef.current && !cameraRef.current.paused && !cameraRef.current.ended) {
      const maxFps = getCurrentFpsLimit();
      detectVideo(
        cameraRef.current,
        model,
        WebcamRef.current,
        detectionActiveRef,
        (fps) => {
          // Safe FPS callback that checks if the global function exists
          if (window.updateVideoFps && typeof window.updateVideoFps === 'function') {
            window.updateVideoFps(fps);
          }
        },
        alertFunctions,
        sensitivity,
        maxFps, // Add FPS limiting
        voiceModes, // Pass voice modes
        getClassIdFromName // Pass getClassIdFromName function
      );
    }
  };

  // Handle camera view mode toggle
  const handleCameraViewToggle = () => {
    setCameraViewMode(prevMode => prevMode === 'contain' ? 'cover' : 'contain');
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
      // Longer delay to ensure backend switch is fully complete
      setTimeout(() => {
        restartDetection();
      }, 200);
    }
  }, [model.net, runtime, open]);

  // Update movement tracking state when state changes
  useEffect(() => {
    // Update global state for any components that need it
    window.movementTrackingState = {
      enabled: isMovementTrackingEnabled,
      isMoving: isUserOnMove
    };
  }, [isMovementTrackingEnabled, isUserOnMove]);

  // Single effect to handle all canvas positioning
  useEffect(() => {
    const updateCanvas = () => {
      if (WebcamRef.current && cameraRef.current) {
        const newStyles = getCanvasStyles();
        Object.assign(WebcamRef.current.style, newStyles);
      }
    };

    // PWA detection
    const isPWA = window.matchMedia('(display-mode: standalone)').matches ||
                  window.navigator.standalone === true;

    // Update immediately with longer delay for PWA
    setTimeout(updateCanvas, isPWA ? 500 : 100);

    // More frequent updates for PWA due to timing issues
    const interval = setInterval(updateCanvas, isPWA ? 100 : 200);

    // Enhanced video event handling for PWA
    const handleVideoReady = () => {
      setTimeout(updateCanvas, isPWA ? 200 : 100);
    };

    if (cameraRef.current) {
      cameraRef.current.addEventListener('loadedmetadata', handleVideoReady);
      cameraRef.current.addEventListener('loadeddata', handleVideoReady);
      cameraRef.current.addEventListener('canplay', handleVideoReady);
      cameraRef.current.addEventListener('canplaythrough', handleVideoReady);
      cameraRef.current.addEventListener('playing', handleVideoReady);
      
      // PWA-specific: Also listen for timeupdate as fallback
      if (isPWA) {
        cameraRef.current.addEventListener('timeupdate', handleVideoReady);
      }
    }

    return () => {
      clearInterval(interval);
      if (cameraRef.current) {
        cameraRef.current.removeEventListener('loadedmetadata', handleVideoReady);
        cameraRef.current.removeEventListener('loadeddata', handleVideoReady);
        cameraRef.current.removeEventListener('canplay', handleVideoReady);
        cameraRef.current.removeEventListener('canplaythrough', handleVideoReady);
        cameraRef.current.removeEventListener('playing', handleVideoReady);
        cameraRef.current.removeEventListener('timeupdate', handleVideoReady);
      }
    };
  }, [cameraViewMode, open]);

  // Get video and canvas styles based on view mode
  const getVideoStyles = () => {
    const baseStyles = {
      pointerEvents: "none",
      backgroundColor: "transparent",
    };

    if (cameraViewMode === 'contain') {
      return {
        ...baseStyles,
        width: "100%",
        objectFit: "contain",
      };
    } else {
      return {
        ...baseStyles,
        height: "100%",
        width: "auto",
        objectFit: "cover",
      };
    }
  };

  const getCanvasStyles = () => {
    const video = cameraRef.current;
    
    // PWA-friendly video ready detection
    const isVideoReady = video && 
                        video.videoWidth > 0 && 
                        video.videoHeight > 0 && 
                        (video.readyState >= 1 || video.currentTime > 0); // More lenient for PWA

    if (!isVideoReady) {
      return { 
        display: "none", 
        pointerEvents: "none" 
      };
    }

    // Use more reliable viewport dimensions for PWA
    const container = video.parentElement;
    const containerWidth = container.clientWidth || window.innerWidth;
    const containerHeight = container.clientHeight || window.innerHeight;
    
    if (cameraViewMode === 'contain') {
      // For PWA, use simpler calculation to avoid getBoundingClientRect issues
      const videoRect = video.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      
      // Fallback calculation if getBoundingClientRect returns zeros (PWA issue)
      const width = videoRect.width > 0 ? videoRect.width : containerWidth;
      const height = videoRect.height > 0 ? videoRect.height : containerHeight;
      const left = videoRect.width > 0 ? (videoRect.left - containerRect.left) : 0;
      const top = videoRect.width > 0 ? (videoRect.top - containerRect.top) : 0;
      
      return {
        position: "absolute",
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
        pointerEvents: "none",
        display: "block",
      };
    } else {
      // Calculate cover mode dimensions
      const videoAspectRatio = video.videoWidth / video.videoHeight;
      const containerAspectRatio = containerWidth / containerHeight;
      
      let width, height;
      if (videoAspectRatio > containerAspectRatio) {
        height = containerHeight;
        width = height * videoAspectRatio;
      } else {
        width = containerWidth;
        height = width / videoAspectRatio;
      }
      
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: `${width}px`,
        height: `${height}px`,
        pointerEvents: "none",
        display: "block",
      };
    }
  };

  return (
    <>
      <div className="flex flex-col h-screen relative">
        <TopBar 
          cameraViewMode={cameraViewMode}
          onCameraViewToggle={handleCameraViewToggle}
        />
        <div className={`flex-1 relative ${cameraViewMode === 'contain' ? 'flex items-center justify-center' : ''}`}>
          <video
            autoPlay
            muted
            playsInline
            webkit-playsinline="true"
            style={getVideoStyles()}
            ref={cameraRef}
            onPlay={() => restartDetection()}
          />
          <canvas
            ref={WebcamRef}
            width={model.inputShape[1]}
            height={model.inputShape[2]}  
            style={getCanvasStyles()}
          />
        </div>
        <ButtomBar />
      </div>
    </>
  );
};

export default WebcamDialog;
