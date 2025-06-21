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

  // Update canvas overlay when video or view mode changes
  useEffect(() => {
    const updateCanvasOverlay = () => {
      if (WebcamRef.current) {
        const newStyles = getCanvasStyles();
        Object.assign(WebcamRef.current.style, newStyles);
      }
    };

    const handleResize = () => {
      // Update canvas overlay on window resize
      setTimeout(updateCanvasOverlay, 50);
    };

    const handleVideoLoad = () => {
      // Update canvas overlay when video metadata loads
      setTimeout(updateCanvasOverlay, 100);
    };

    const handleVideoPlay = () => {
      // Update canvas overlay when video starts playing
      setTimeout(updateCanvasOverlay, 150);
    };

    // Initial update with delay to ensure video is ready
    setTimeout(updateCanvasOverlay, 200);

    // Listen for changes
    window.addEventListener('resize', handleResize);
    if (cameraRef.current) {
      cameraRef.current.addEventListener('loadedmetadata', handleVideoLoad);
      cameraRef.current.addEventListener('play', handleVideoPlay);
      cameraRef.current.addEventListener('canplay', handleVideoLoad);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (cameraRef.current) {
        cameraRef.current.removeEventListener('loadedmetadata', handleVideoLoad);
        cameraRef.current.removeEventListener('play', handleVideoPlay);
        cameraRef.current.removeEventListener('canplay', handleVideoLoad);
      }
    };
  }, [cameraViewMode, model.net]); // Add model.net as dependency

  // Additional effect to update canvas when video is ready
  useEffect(() => {
    const updateCanvasWhenReady = () => {
      if (WebcamRef.current && cameraRef.current && cameraRef.current.videoWidth > 0) {
        const newStyles = getCanvasStyles();
        Object.assign(WebcamRef.current.style, newStyles);
      }
    };

    // Check periodically if video is ready during initial load
    const checkInterval = setInterval(() => {
      if (cameraRef.current && cameraRef.current.videoWidth > 0) {
        updateCanvasWhenReady();
        clearInterval(checkInterval);
      }
    }, 100);

    // Clear interval after 5 seconds to avoid infinite checking
    const timeoutId = setTimeout(() => {
      clearInterval(checkInterval);
    }, 5000);

    return () => {
      clearInterval(checkInterval);
      clearTimeout(timeoutId);
    };
  }, [open]); // Run when dialog opens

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
    
    // Fallback styles if video is not ready
    if (!video) {
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        display: "none", // Hide canvas until video is ready
      };
    }

    if (cameraViewMode === 'contain') {
      // For contain mode, use the video element's actual dimensions
      const videoRect = video.getBoundingClientRect();
      const containerRect = video.parentElement.getBoundingClientRect();
      
      const left = videoRect.left - containerRect.left;
      const top = videoRect.top - containerRect.top;
      
      return {
        position: "absolute",
        left: `${left}px`,
        top: `${top}px`,
        width: `${videoRect.width}px`,
        height: `${videoRect.height}px`,
        pointerEvents: "none",
        backgroundColor: "transparent",
      };
    } else {
      // For cover mode, calculate the actual rendered video content dimensions
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;
      const containerRect = video.parentElement.getBoundingClientRect();
      
      if (!videoWidth || !videoHeight) {
        // Fallback if video dimensions aren't available yet
        return {
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: `${containerRect.width}px`,
          height: `${containerRect.height}px`,
          pointerEvents: "none",
          backgroundColor: "transparent",
        };
      }
      
      // Calculate aspect ratios
      const videoAspectRatio = videoWidth / videoHeight;
      const containerAspectRatio = containerRect.width / containerRect.height;
      
      let renderedWidth, renderedHeight;
      
      if (videoAspectRatio > containerAspectRatio) {
        // Video is wider than container - height fills container, width overflows
        renderedHeight = containerRect.height;
        renderedWidth = containerRect.height * videoAspectRatio;
      } else {
        // Video is taller than container - width fills container, height overflows
        renderedWidth = containerRect.width;
        renderedHeight = containerRect.width / videoAspectRatio;
      }
      
      return {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: `${renderedWidth}px`,
        height: `${renderedHeight}px`,
        pointerEvents: "none",
        backgroundColor: "transparent",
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
