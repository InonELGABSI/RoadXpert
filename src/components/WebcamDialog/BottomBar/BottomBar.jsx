import { Flag, MessageCircleWarning, Share, Activity, Zap, Volume2, Focus } from "lucide-react";
import React, { useState, useEffect } from "react";
import GlassContainer from "@/components/ui/GlassContainer";

const BottomBar = () => {
  const [fps, setFps] = useState(0);
  const [speed, setSpeed] = useState(1.0);
  const [locationSpeed, setLocationSpeed] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [showMovementAlerts, setShowMovementAlerts] = useState(false);

  // Listen for FPS updates from detection
  useEffect(() => {
    window.updateVideoFps = (newFps) => {
      setFps(Math.round(newFps));
    };

    return () => {
      delete window.updateVideoFps;
    };
  }, []);

  // Get performance level for speed indicator
  useEffect(() => {
    const updateSpeed = () => {
      const performanceLevel = localStorage.getItem('modelPerformanceLevel') || 'normal';
      const speedMapping = {
        'unlimited': 2.0,
        'amazing': 1.5,
        'normal': 1.0
      };
      setSpeed(speedMapping[performanceLevel] || 1.0);
    };

    updateSpeed();
    // Listen for performance changes
    window.addEventListener('storage', updateSpeed);
    return () => window.removeEventListener('storage', updateSpeed);
  }, []);

  // Add geolocation tracking for speed chip
  useEffect(() => {
    // Global function to update location speed
    window.updateLocationSpeed = (speedKmh, moving) => {
      setLocationSpeed(speedKmh);
      setIsMoving(moving);
      setShowMovementAlerts(true);
    };

    // Global function to trigger speed chip update
    window.triggerSpeedChipUpdate = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const speed = position.coords.speed || 0; // m/s
            const speedKmh = speed * 3.6; // Convert to km/h
            const moving = speedKmh > 1; // Consider moving if speed > 1 km/h
            window.updateLocationSpeed(speedKmh, moving);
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

    // Trigger initial speed update
    setTimeout(() => {
      if (window.triggerSpeedChipUpdate) {
        window.triggerSpeedChipUpdate();
      }
    }, 1000);

    // Set up periodic speed updates
    const speedUpdateInterval = setInterval(() => {
      if (window.triggerSpeedChipUpdate) {
        window.triggerSpeedChipUpdate();
      }
    }, 2000);

    return () => {
      clearInterval(speedUpdateInterval);
      delete window.updateLocationSpeed;
      delete window.triggerSpeedChipUpdate;
    };
  }, []);

  // Get movement tracking state
  const isMovementTrackingEnabled = window.movementTrackingState?.enabled || false;
  const isUserOnMove = window.movementTrackingState?.isMoving || false;

  return (
    <div 
      className="fixed left-1/2 transform -translate-x-1/2 flex gap-3 z-50 pointer-events-none"
      style={{
        bottom: `calc(24px + env(safe-area-inset-bottom))`, // Adjust for safe area
      }}
    >
      {/* FPS Chip */}
      <GlassContainer 
        variant="chip" 
        className="px-2 py-1 rounded-full flex items-center touch-target"
        pulse={fps > 0}
      >
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-white/80" />
          <span className="text-sm font-medium text-white/90 whitespace-nowrap">
            {fps > 0 ? `${fps} FPS` : '-- FPS'}
          </span>
        </div>
      </GlassContainer>

      {/* Speed Chip with Geolocation */}
      {showMovementAlerts && (
        <GlassContainer 
          variant="chip" 
          className={`px-2 py-1 rounded-full flex items-center gap-3 touch-target ${
            isMoving 
              ? 'bg-emerald-400/15 ring-emerald-300/25' 
              : 'bg-red-400/15 ring-red-300/25'
          }`}
          glow={isMoving}
        >
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${
              isMoving ? 'bg-emerald-400' : 'bg-red-400'
            }`}></div>
            <span className={`text-sm font-medium whitespace-nowrap ${
              isMoving ? 'text-emerald-200' : 'text-red-200'
            }`}>
              {locationSpeed.toFixed(1)} km/h
            </span>
          </div>

          {/* Movement Alert Icons */}
          <div className="flex items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              !isMovementTrackingEnabled ? 'bg-gray-500' : 
              (isUserOnMove ? 'bg-emerald-500' : 'bg-red-500')
            }`} style={{ opacity: isMovementTrackingEnabled ? 1 : 0.4 }}>
              <Volume2 className="w-3 h-3 text-white" />
            </div>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              !isMovementTrackingEnabled ? 'bg-gray-500' : 
              (isUserOnMove ? 'bg-emerald-500' : 'bg-red-500')
            }`} style={{ opacity: isMovementTrackingEnabled ? 1 : 0.4 }}>
              <Focus className="w-3 h-3 text-white" />
            </div>
          </div>
        </GlassContainer>
      )}

      {/* Optional: Additional action chips - uncomment if needed */}
      {/* <GlassContainer 
        variant="chip" 
        className="px-3 py-2 rounded-full pointer-events-auto"
      >
        <Share className="w-4 h-4 text-white/80" />
      </GlassContainer> */}
    </div>
  );
};

export default BottomBar;
