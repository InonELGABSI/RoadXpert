import React from 'react';
import GlassContainer from './GlassContainer';
import { Activity, Zap, Settings, Volume2, Focus } from 'lucide-react';

const GlassmorphismDemo = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 relative overflow-hidden">
      {/* Background noise texture */}
      <div className="absolute inset-0 pointer-events-none bg-noise opacity-5 mix-blend-soft-light"></div>
      
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-900/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <div className="relative z-10 p-8 space-y-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            Glassmorphism Design System
          </h1>
          <p className="text-gray-300 text-lg">Modern Liquid Glass UI for Camera Interface</p>
        </div>

        {/* Top Bar Demo */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Top Bar</h2>
          <div className="flex justify-center">
            <GlassContainer 
              variant="dark-bar"
              className="flex items-center justify-between px-6 py-3 rounded-full min-w-[320px] max-w-md w-full"
            >
              <div className="text-xl font-bold text-white">
                <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  RoadXpert
                </span>
              </div>
              <button className="flex items-center justify-center p-2 rounded-full hover:bg-white/10 transition-all duration-200 group">
                <Settings className="w-5 h-5 text-white/80 group-hover:text-white group-hover:rotate-90 transition-all duration-300" />
              </button>
            </GlassContainer>
          </div>
        </div>

        {/* Telemetry Chips Demo */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Telemetry Chips</h2>
          <div className="flex justify-center gap-4">
            {/* FPS Chip */}
            <GlassContainer 
              variant="chip" 
              className="px-4 py-2 rounded-full"
              pulse={true}
            >
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-white/80" />
                <span className="text-sm font-medium text-white/90">60 FPS</span>
              </div>
            </GlassContainer>

            {/* Speed Chip with enhanced styling */}
            <GlassContainer 
              variant="chip" 
              className="px-4 py-2 rounded-full bg-emerald-400/15 ring-emerald-300/25"
              glow={true}
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-300" />
                <span className="text-sm font-medium text-emerald-200">2.5×</span>
              </div>
            </GlassContainer>

            {/* Voice Alert Chip */}
            <GlassContainer 
              variant="chip" 
              className="px-3 py-2 rounded-full"
            >
              <Volume2 className="w-4 h-4 text-white/80" />
            </GlassContainer>

            {/* Focus Alert Chip */}
            <GlassContainer 
              variant="chip" 
              className="px-3 py-2 rounded-full"
            >
              <Focus className="w-4 h-4 text-white/80" />
            </GlassContainer>
          </div>
        </div>

        {/* Variant Showcase */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Glass Variants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <GlassContainer variant="default" className="p-6 rounded-xl">
              <h3 className="font-semibold text-white mb-2">Default Glass</h3>
              <p className="text-white/70 text-sm">Standard glassmorphism with subtle transparency</p>
            </GlassContainer>

            <GlassContainer variant="dark" className="p-6 rounded-xl">
              <h3 className="font-semibold text-white mb-2">Dark Glass</h3>
              <p className="text-white/70 text-sm">Darker variant optimized for camera interfaces</p>
            </GlassContainer>

            <GlassContainer variant="bar" className="p-6 rounded-xl">
              <h3 className="font-semibold text-white mb-2">Bar Glass</h3>
              <p className="text-white/70 text-sm">Perfect for navigation and control bars</p>
            </GlassContainer>
          </div>
        </div>

        {/* Animation Examples */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">Animations</h2>
          <div className="flex justify-center gap-4">
            <GlassContainer 
              variant="chip" 
              className="px-4 py-2 rounded-full"
              pulse={true}
            >
              <span className="text-sm font-medium text-white/90">Pulse</span>
            </GlassContainer>

            <GlassContainer 
              variant="chip" 
              className="px-4 py-2 rounded-full"
              glow={true}
            >
              <span className="text-sm font-medium text-white/90">Glow</span>
            </GlassContainer>
          </div>
        </div>

        {/* Performance Notes */}
        <div className="mt-12 p-6 rounded-xl bg-black/20 border border-white/10">
          <h3 className="text-lg font-semibold text-white mb-3">Performance Features</h3>
          <ul className="text-white/70 space-y-2 text-sm">
            <li>• Dark background optimized for OLED battery efficiency</li>
            <li>• Backdrop-filter with performance masking</li>
            <li>• GPU-accelerated animations with transform3d</li>
            <li>• WCAG 2.2 compliant contrast ratios</li>
            <li>• Touch-friendly 48dp minimum tap targets</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default GlassmorphismDemo; 