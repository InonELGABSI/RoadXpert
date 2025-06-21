import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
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
  
  // Performance optimization: Reduce canvas update frequency
  const lastUpdateRef = useRef(0);
  const updateThrottleRef = useRef(null);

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
  
  // Mobile detection for FPS limiting - memoized
  const isTouchDevice = useMemo(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
  }, []);

  // Get current performance level and FPS limit - memoized and cached
  const getCurrentFpsLimit = useCallback(() => {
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
  }, []);

  // Create alert functions object - memoized to prevent re-creation
  const alertFunctions = useMemo(() => ({
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    getUserOnMove,
    roiVisibility
  }), [isUserEnabledForBox, isUserEnabledForFocus, isUserEnabledForVoice, isUserEnabledForRoi, getUserOnMove, roiVisibility]);

  // Function to restart detection - memoized
  const restartDetection = useCallback(() => {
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
  }, [cameraRef, model, alertFunctions, sensitivity, voiceModes, getClassIdFromName, getCurrentFpsLimit]);

  // Handle camera view mode toggle - memoized
  const handleCameraViewToggle = useCallback(() => {
    setCameraViewMode(prevMode => prevMode === 'contain' ? 'cover' : 'contain');
  }, []);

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
  }, [model.net, runtime, open, restartDetection]);

  // Update movement tracking state when state changes
  useEffect(() => {
    // Update global state for any components that need it
    window.movementTrackingState = {
      enabled: isMovementTrackingEnabled,
      isMoving: isUserOnMove
    };
  }, [isMovementTrackingEnabled, isUserOnMove]);

  // Optimized canvas positioning with throttling
  const updateCanvasPosition = useCallback(() => {
    if (!WebcamRef.current || !cameraRef.current) return;
    
    const now = Date.now();
    // Throttle updates to max 10 FPS (100ms)
    if (now - lastUpdateRef.current < 100) return;
    
    lastUpdateRef.current = now;
    
    const newStyles = getCanvasStyles();
    Object.assign(WebcamRef.current.style, newStyles);
  }, [cameraViewMode]);

  // Debounced canvas update function
  const debouncedUpdateCanvas = useCallback(() => {
    if (updateThrottleRef.current) {
      clearTimeout(updateThrottleRef.current);
    }
    updateThrottleRef.current = setTimeout(updateCanvasPosition, 50);
  }, [updateCanvasPosition]);

  // Optimized effect for canvas positioning - reduced frequency
  useEffect(() => {
    // PWA detection - memoized
    const isPWA = window.matchMedia('(display-mode: standalone)').matches ||
                  window.navigator.standalone === true;

    // Initial update with appropriate delay
    setTimeout(updateCanvasPosition, isPWA ? 300 : 100);

    // Reduced interval frequency - canvas updates every 500ms instead of 100-200ms
    const interval = setInterval(updateCanvasPosition, 500);

    // Simplified video event handling - only essential events
    const handleVideoReady = debouncedUpdateCanvas;

    if (cameraRef.current) {
      cameraRef.current.addEventListener('loadedmetadata', handleVideoReady);
      cameraRef.current.addEventListener('canplay', handleVideoReady);
      cameraRef.current.addEventListener('playing', handleVideoReady);
    }

    // Cleanup
    return () => {
      clearInterval(interval);
      if (updateThrottleRef.current) {
        clearTimeout(updateThrottleRef.current);
      }
      if (cameraRef.current) {
        cameraRef.current.removeEventListener('loadedmetadata', handleVideoReady);
        cameraRef.current.removeEventListener('canplay', handleVideoReady);
        cameraRef.current.removeEventListener('playing', handleVideoReady);
      }
    };
  }, [cameraViewMode, open, updateCanvasPosition, debouncedUpdateCanvas]);

  // Memoized video styles to prevent re-creation
  const videoStyles = useMemo(() => {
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
  }, [cameraViewMode]);

  // Optimized canvas styles calculation
  const getCanvasStyles = useCallback(() => {
    const video = cameraRef.current;
    
    // PWA-friendly video ready detection
    const isVideoReady = video && 
                        video.videoWidth > 0 && 
                        video.videoHeight > 0 && 
                        (video.readyState >= 1 || video.currentTime > 0);

    if (!isVideoReady) {
      return { 
        display: "none", 
        pointerEvents: "none" 
      };
    }

    // Use cached container dimensions to avoid repeated calculations
    const container = video.parentElement;
    const containerWidth = container?.clientWidth || window.innerWidth;
    const containerHeight = container?.clientHeight || window.innerHeight;
    
    if (cameraViewMode === 'contain') {
      // Optimized calculation for contain mode
      try {
        const videoRect = video.getBoundingClientRect();
        const containerRect = container?.getBoundingClientRect();
        
        if (videoRect.width > 0 && containerRect) {
          return {
            position: "absolute",
            left: `${videoRect.left - containerRect.left}px`,
            top: `${videoRect.top - containerRect.top}px`,
            width: `${videoRect.width}px`,
            height: `${videoRect.height}px`,
            pointerEvents: "none",
            display: "block",
          };
        }
      } catch (error) {
        // Fallback for PWA issues
        console.warn('getBoundingClientRect failed, using fallback');
      }
      
      // Fallback calculation
      return {
        position: "absolute",
        left: "0px",
        top: "0px",
        width: `${containerWidth}px`,
        height: `${containerHeight}px`,
        pointerEvents: "none",
        display: "block",
      };
    } else {
      // Optimized cover mode calculation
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
  }, [cameraViewMode]);

  // Memoized container class to prevent re-computation
  const containerClass = useMemo(() => 
    `flex-1 relative ${cameraViewMode === 'contain' ? 'flex items-center justify-center' : ''}`,
    [cameraViewMode]
  );

  return (
    <>
      <div className="flex flex-col h-screen relative">
        <TopBar 
          cameraViewMode={cameraViewMode}
          onCameraViewToggle={handleCameraViewToggle}
        />
        <div className={containerClass}>
          <video
            autoPlay
            muted
            playsInline
            webkit-playsinline="true"
            style={videoStyles}
            ref={cameraRef}
            onPlay={restartDetection}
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

export default React.memo(WebcamDialog);
