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
    sensitivity,
    roiVisibility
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
        amazing: { runtime: 'webgl', maxFps: 15 }, // Always 15 FPS for Amazing mode
        normal: { runtime: 'wasm', maxFps: null }
      };
      
      const currentLevel = performanceLevels[savedPerformanceLevel];
      const maxFps = currentLevel?.maxFps;
      
      if (maxFps) {
        console.log(`📱 FPS limiting active: ${maxFps} FPS (Performance: ${savedPerformanceLevel}, Device: ${isTouchDevice() ? 'Mobile' : 'Desktop'})`);
      }
      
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
      console.log('📷 Restarting webcam detection');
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
        maxFps // Add FPS limiting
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

  // Create FPS chip that doesn't cause re-renders
  useEffect(() => {
    // Create FPS chip element directly in DOM
    const fpsChip = document.createElement('div');
    fpsChip.id = 'fps-chip';
    fpsChip.style.cssText = `
      position: fixed;
      bottom: 16px;
      left: 16px;
      z-index: 10000;
      pointer-events: none;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(4px);
      border-radius: 9999px;
      padding: 4px 12px;
      color: white;
      font-size: 12px;
      font-family: monospace;
      border: 1px solid rgba(255, 255, 255, 0.3);
      display: none;
      align-items: center;
      gap: 6px;
    `;
    
    fpsChip.innerHTML = `
      <div style="
        width: 6px;
        height: 6px;
        background-color: #4ade80;
        border-radius: 50%;
        animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      "></div>
      <span id="fps-value" style="font-weight: bold; color: #4ade80;">0 FPS</span>
    `;
    
    document.body.appendChild(fpsChip);

    // Create Speed chip element directly in DOM
    const speedChip = document.createElement('div');
    speedChip.id = 'speed-chip';
    speedChip.style.cssText = `
      position: fixed;
      bottom: 60px;
      left: 16px;
      z-index: 10000;
      pointer-events: none;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(4px);
      border-radius: 9999px;
      padding: 4px 12px;
      color: white;
      font-size: 12px;
      font-family: monospace;
      border: 1px solid rgba(255, 255, 255, 0.3);
      display: none;
      align-items: center;
      gap: 6px;
    `;
    
    speedChip.innerHTML = `
      <div id="speed-indicator" style="
        width: 6px;
        height: 6px;
        background-color: #facc15;
        border-radius: 50%;
        animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      "></div>
      <span id="speed-value" style="font-weight: bold; color: #facc15;">Loading...</span>
    `;
    
    document.body.appendChild(speedChip);
    
    // Show speed chip immediately with loading state
    speedChip.style.display = 'flex';
    
    // Trigger speed chip update with latest GPS data (if available)
    setTimeout(() => {
      if (window.triggerSpeedChipUpdate && typeof window.triggerSpeedChipUpdate === 'function') {
        window.triggerSpeedChipUpdate();
      }
    }, 100); // Small delay to ensure DOM elements are ready
    
    // FPS tracking variables
    let fpsTracker = { count: 0, sum: 0, lastUpdate: Date.now() };
    
    // Global function to update FPS without React re-renders
    window.updateVideoFps = (newFps) => {
      // Validate the FPS value
      const fpsValue = parseFloat(newFps);
      if (isNaN(fpsValue) || fpsValue <= 0) {
        console.warn('Invalid FPS value received:', newFps);
        return;
      }
      
      fpsTracker.count++;
      fpsTracker.sum += fpsValue;
      
      const now = Date.now();
      if (fpsTracker.count >= 15 || (now - fpsTracker.lastUpdate) > 2000) {
        const avgFps = (fpsTracker.sum / fpsTracker.count).toFixed(1);
        const fpsValueElement = document.getElementById('fps-value');
        
        if (fpsValueElement) {
          fpsValueElement.textContent = `${avgFps} FPS`;
          // Update color based on FPS
          const color = parseFloat(avgFps) >= 20 ? '#4ade80' :
                       parseFloat(avgFps) >= 10 ? '#facc15' : '#ef4444';
          fpsValueElement.style.color = color;
        }
        
        fpsChip.style.display = 'flex';
        
        // Reset tracker
        fpsTracker = { count: 0, sum: 0, lastUpdate: now };
      }
    };

    // Global function to update Speed without React re-renders
    window.updateLocationSpeed = (speed, isMoving) => {
      const speedValueElement = document.getElementById('speed-value');
      const speedIndicatorElement = document.getElementById('speed-indicator');
      
      if (speedValueElement && speedIndicatorElement) {
        speedValueElement.textContent = `${speed.toFixed(1)} km/h`;
        
        // Update color and animation based on movement
        const color = isMoving ? '#4ade80' : '#ef4444';
        const pulseAnimation = isMoving ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none';
        
        speedValueElement.style.color = color;
        speedIndicatorElement.style.backgroundColor = color;
        speedIndicatorElement.style.animation = pulseAnimation;
      }
      
      speedChip.style.display = 'flex';
    };
    
    window.hideVideoFps = () => {
      fpsChip.style.display = 'none';
    };

    window.hideLocationSpeed = () => {
      const speedChip = document.getElementById('speed-chip');
      if (speedChip) {
        speedChip.style.display = 'none';
      }
    };
    
    // Cleanup function
    return () => {
      if (document.getElementById('fps-chip')) {
        document.body.removeChild(fpsChip);
      }
      if (document.getElementById('speed-chip')) {
        document.body.removeChild(speedChip);
      }
      delete window.updateVideoFps;
      delete window.hideVideoFps;
      delete window.updateLocationSpeed;
      delete window.hideLocationSpeed;
    };
  }, []);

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
              onPlay={() => {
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
                  maxFps // Add FPS limiting
                );
              }}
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
