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
    getEnglishFromClassId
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
        maxFps, // Add FPS limiting
        voiceModes, // Pass voice modes
        getEnglishFromClassId // Pass getEnglishFromClassId function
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

  // Update movement tracking state and refresh icons when state changes
  useEffect(() => {
    // Update global state
    window.movementTrackingState = {
      enabled: isMovementTrackingEnabled,
      isMoving: isUserOnMove
    };
    
    // Refresh movement icons if speed chip exists
    const movementAlertsElement = document.getElementById('movement-alerts');
    const voiceIconElement = document.getElementById('voice-icon');
    const focusIconElement = document.getElementById('focus-icon');
    
    if (movementAlertsElement && voiceIconElement && focusIconElement) {
      const alertsActive = isMovementTrackingEnabled && isUserOnMove;
      
      // Always show movement alerts container but with opacity based on tracking state
      movementAlertsElement.style.display = 'flex';
      movementAlertsElement.style.opacity = isMovementTrackingEnabled ? '1' : '0.4';
      
      // Update icon colors: gray when disabled, red when enabled but stationary, green when enabled and moving
      const iconColor = !isMovementTrackingEnabled ? '#6b7280' : (isUserOnMove ? '#10b981' : '#ef4444');
      voiceIconElement.style.background = iconColor;
      focusIconElement.style.background = iconColor;
    }
  }, [isMovementTrackingEnabled, isUserOnMove]);

  // Create FPS chip that doesn't cause re-renders
  useEffect(() => {
    // Add custom CSS animations for the chips
    const style = document.createElement('style');
    style.textContent = `
      @keyframes chip-pulse {
        0%, 100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.7;
          transform: scale(1.15);
        }
      }
      
      @keyframes chip-glow {
        0%, 100% {
          filter: brightness(1) drop-shadow(0 0 8px rgba(255, 255, 255, 0.2));
        }
        50% {
          filter: brightness(1.1) drop-shadow(0 0 12px rgba(255, 255, 255, 0.3));
        }
      }
      
      .chip-enter {
        animation: chip-slide-in 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      
      @keyframes chip-slide-in {
        from {
          opacity: 0;
          transform: translateX(-100%) scale(0.8);
        }
        to {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
      }
    `;
    document.head.appendChild(style);

    // Create FPS chip element directly in DOM (positioned on the left)
    const fpsChip = document.createElement('div');
    fpsChip.id = 'fps-chip';
    fpsChip.style.cssText = `
      position: fixed;
      bottom: calc(20px + env(safe-area-inset-bottom));
      left: calc(20px + env(safe-area-inset-left));
      z-index: 10000;
      pointer-events: none;
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.9));
      backdrop-filter: blur(16px) saturate(180%);
      border-radius: 16px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.3),
        0 1px 0 rgba(255, 255, 255, 0.1) inset,
        0 -1px 0 rgba(0, 0, 0, 0.2) inset;
      display: none;
      align-items: center;
      gap: 10px;
      transform: translateY(0);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      min-width: 80px;
      height: 40px;
    `;
    
    fpsChip.innerHTML = `
      <div style="
        width: 8px;
        height: 8px;
        background: linear-gradient(45deg, #10b981, #6ee7b7);
        border-radius: 50%;
        animation: chip-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        box-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
      "></div>
      <span id="fps-value" style="
        font-weight: 600; 
        color: #f8fafc;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        letter-spacing: 0.5px;
      ">0 FPS</span>
    `;
    
    document.body.appendChild(fpsChip);

    // Create Speed chip element directly in DOM (positioned on the right)
    const speedChip = document.createElement('div');
    speedChip.id = 'speed-chip';
    speedChip.style.cssText = `
      position: fixed;
      bottom: calc(20px + env(safe-area-inset-bottom));
      right: calc(20px + env(safe-area-inset-right));
      z-index: 10000;
      pointer-events: none;
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.9));
      backdrop-filter: blur(16px) saturate(180%);
      border-radius: 16px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-weight: 600;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.3),
        0 1px 0 rgba(255, 255, 255, 0.1) inset,
        0 -1px 0 rgba(0, 0, 0, 0.2) inset;
      display: none;
      align-items: center;
      gap: 10px;
      transform: translateY(0);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      min-width: 95px;
      height: 40px;
    `;
    
    speedChip.innerHTML = `
      <div id="speed-indicator" style="
        width: 8px;
        height: 8px;
        background: linear-gradient(45deg, #f59e0b, #fbbf24);
        border-radius: 50%;
        animation: chip-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        box-shadow: 0 0 8px rgba(245, 158, 11, 0.4);
      "></div>
      <span id="speed-value" style="
        font-weight: 600; 
        color: #f8fafc;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
        letter-spacing: 0.5px;
      ">Loading...</span>
    `;
    
    // Create movement alerts container dynamically
    const movementAlerts = document.createElement('div');
    movementAlerts.id = 'movement-alerts';
    
    movementAlerts.style.cssText = `
      display: flex;
      align-items: center;
      gap: 4px;
      opacity: ${isMovementTrackingEnabled ? '1' : '0.4'};
    `;
    
    // Create voice icon
    const voiceIcon = document.createElement('div');
    voiceIcon.id = 'voice-icon';
    const voiceIconColor = !isMovementTrackingEnabled ? '#6b7280' : (isUserOnMove ? '#10b981' : '#ef4444');
    voiceIcon.style.cssText = `
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${voiceIconColor};
      transition: all 0.3s ease;
    `;
    voiceIcon.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
      </svg>
    `;
    
    // Create focus icon
    const focusIcon = document.createElement('div');
    focusIcon.id = 'focus-icon';
    const focusIconColor = !isMovementTrackingEnabled ? '#6b7280' : (isUserOnMove ? '#10b981' : '#ef4444');
    focusIcon.style.cssText = `
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${focusIconColor};
      transition: all 0.3s ease;
    `;
    focusIcon.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <circle cx="12" cy="12" r="6"></circle>
        <circle cx="12" cy="12" r="2"></circle>
      </svg>
    `;
    
    // Append icons to movement alerts container
    movementAlerts.appendChild(voiceIcon);
    movementAlerts.appendChild(focusIcon);
    
    // Append movement alerts to speed chip
    speedChip.appendChild(movementAlerts);
    
    document.body.appendChild(speedChip);
    
    // Show speed chip immediately with loading state and entrance animation
    speedChip.style.display = 'flex';
    speedChip.classList.add('chip-enter');
    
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
        const fpsIndicator = fpsChip.querySelector('div');
        
        if (fpsValueElement && fpsIndicator) {
          fpsValueElement.textContent = `${avgFps} FPS`;
          
          // Update color and gradient based on FPS with modern styling
          if (parseFloat(avgFps) >= 20) {
            // Excellent - Green gradient
            fpsValueElement.style.color = '#ecfdf5';
            fpsIndicator.style.background = 'linear-gradient(45deg, #10b981, #6ee7b7)';
            fpsIndicator.style.boxShadow = '0 0 12px rgba(16, 185, 129, 0.6)';
          } else if (parseFloat(avgFps) >= 10) {
            // Good - Amber gradient
            fpsValueElement.style.color = '#fffbeb';
            fpsIndicator.style.background = 'linear-gradient(45deg, #f59e0b, #fbbf24)';
            fpsIndicator.style.boxShadow = '0 0 12px rgba(245, 158, 11, 0.6)';
          } else {
            // Poor - Red gradient
            fpsValueElement.style.color = '#fef2f2';
            fpsIndicator.style.background = 'linear-gradient(45deg, #ef4444, #f87171)';
            fpsIndicator.style.boxShadow = '0 0 12px rgba(239, 68, 68, 0.6)';
          }
        }
        
        // Add entrance animation if chip was hidden
        if (fpsChip.style.display === 'none') {
          fpsChip.classList.add('chip-enter');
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
      const movementAlertsElement = document.getElementById('movement-alerts');
      const voiceIconElement = document.getElementById('voice-icon');
      const focusIconElement = document.getElementById('focus-icon');
      
      if (speedValueElement && speedIndicatorElement) {
        speedValueElement.textContent = `${speed.toFixed(1)} km/h`;
        
        // Update color and animation based on movement with modern styling
        if (isMoving) {
          // Moving - Green gradient
          speedValueElement.style.color = '#ecfdf5';
          speedIndicatorElement.style.background = 'linear-gradient(45deg, #10b981, #6ee7b7)';
          speedIndicatorElement.style.boxShadow = '0 0 12px rgba(16, 185, 129, 0.6)';
          speedIndicatorElement.style.animation = 'chip-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite';
        } else {
          // Not moving - Red gradient
          speedValueElement.style.color = '#fef2f2';
          speedIndicatorElement.style.background = 'linear-gradient(45deg, #ef4444, #f87171)';
          speedIndicatorElement.style.boxShadow = '0 0 12px rgba(239, 68, 68, 0.6)';
          speedIndicatorElement.style.animation = 'none';
        }
      }
      
      // Update movement alert icons using stored state
      if (movementAlertsElement && voiceIconElement && focusIconElement) {
        const isTrackingEnabled = window.movementTrackingState?.enabled || false;
        const isMoving = window.movementTrackingState?.isMoving || false;
        
        // Always show movement alerts container but with opacity based on tracking state
        movementAlertsElement.style.display = 'flex';
        movementAlertsElement.style.opacity = isTrackingEnabled ? '1' : '0.4';
        
        // Update icon colors: gray when disabled, red when enabled but stationary, green when enabled and moving
        const iconColor = !isTrackingEnabled ? '#6b7280' : (isMoving ? '#10b981' : '#ef4444');
        voiceIconElement.style.background = iconColor;
        focusIconElement.style.background = iconColor;
      }
      
      // Show speed chip if it was hidden
      if (speedChip.style.display === 'none') {
        speedChip.classList.add('chip-enter');
      }
      speedChip.style.display = 'flex';
    };

    // Global function to trigger speed chip update
    window.triggerSpeedChipUpdate = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const speed = position.coords.speed || 0; // m/s
            const speedKmh = speed * 3.6; // Convert to km/h
            const isMoving = speedKmh > 1; // Consider moving if speed > 1 km/h
            window.updateLocationSpeed(speedKmh, isMoving);
          },
          (error) => {
            console.warn('Geolocation error:', error);
            // Show default state if geolocation fails
            window.updateLocationSpeed(0, false);
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 60000
          }
        );
      } else {
        console.warn('Geolocation not supported');
        window.updateLocationSpeed(0, false);
      }
    };

    // Cleanup function to remove chips on unmount
    return () => {
      const existingFpsChip = document.getElementById('fps-chip');
      const existingSpeedChip = document.getElementById('speed-chip');
      
      if (existingFpsChip) {
        existingFpsChip.remove();
      }
      
      if (existingSpeedChip) {
        existingSpeedChip.remove();
      }
      
      // Remove global functions
      delete window.updateVideoFps;
      delete window.updateLocationSpeed;
      delete window.triggerSpeedChipUpdate;
      delete window.movementTrackingState;
      
      // Remove style
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    };
  }, []);

  return (
    <>
      <div className="flex flex-col h-screen">
        <TopBar />
        <div className="flex-1 relative">
          <video
            autoPlay
            muted
            playsInline
            webkit-playsinline="true"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              pointerEvents: "none",
              backgroundColor: "#000",
            }}
            ref={cameraRef}
            onPlay={() => restartDetection()}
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
        <ButtomBar />
      </div>
    </>
  );
};

export default WebcamDialog;
