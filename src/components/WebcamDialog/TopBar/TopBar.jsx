import { Settings, Maximize2, Minimize2 } from "lucide-react";
import React from "react";
import { Link } from "react-router";
import GlassContainer from "@/components/ui/GlassContainer";

const TopBar = ({ cameraViewMode, onCameraViewToggle }) => {
  return (
    <div className="relative">
      {/* Animated gradient background for contain mode */}
      {cameraViewMode === 'contain' && (
        <div 
          className="fixed z-40 left-1/2 transform -translate-x-1/2 w-4/5 h-14 rounded-full opacity-50"
          style={{
            top: `calc(16px + env(safe-area-inset-top))`,
            background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
            backgroundSize: '400% 400%',
            animation: 'gradient-animation 15s ease infinite',
          }}
        />
      )}
      
      <GlassContainer 
        variant="bar"
        className="fixed top-safe z-50 left-1/2 transform -translate-x-1/2 flex items-center justify-between px-2 py-1 rounded-full w-4/5"
        style={{
          top: `calc(16px + env(safe-area-inset-top))`,
          // Different glass effects based on mode
          ...(cameraViewMode === 'contain' ? {
            // For contain mode, reduce opacity to let gradient show through
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(20px) saturate(180%)',
          } : {
            // For cover mode, use true liquid glass (transparent with blur)
            background: 'rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(16px) saturate(180%)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
          })
        }}
        glow={false}
      >
        {/* Logo/Brand */}
        <div className="flex items-center p-2 justify-center text-2xl font-bold text-white cursor-pointer tracking-wide">
          <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            RoadXpert
          </span>
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Camera View Toggle Button */}
          <button
            onClick={onCameraViewToggle}
            className="flex items-center justify-center p-2 rounded-full transition-colors duration-300 touch-manipulation group touch-target"
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
            }}
            title={cameraViewMode === 'contain' ? 'Fit to height' : 'Show full camera'}
          >
            {cameraViewMode === 'contain' ? (
              <Maximize2 className="w-6 h-6 text-white/80 group-hover:text-white transition-colors duration-300" />
            ) : (
              <Minimize2 className="w-6 h-6 text-white/80 group-hover:text-white transition-colors duration-300" />
            )}
          </button>

          {/* Settings Button */}
          <Link 
            to="/settings" 
            className="flex items-center justify-center p-2 rounded-full transition-colors duration-300 touch-manipulation group touch-target"
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
            }}
            title="Settings"
          >
            <Settings className="w-6 h-6 text-white/80 group-hover:text-white group-hover:rotate-90 transition-all duration-300" />
          </Link>
        </div>
      </GlassContainer>

      {/* Add the keyframes for gradient animation in a style tag */}
      <style jsx>{`
        @keyframes gradient-animation {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>
    </div>
  );
};

export default TopBar;
