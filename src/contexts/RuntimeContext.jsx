import React, { createContext, useContext, useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-wasm';
import { stopAllDetection, resetDetectionId } from '@/utils/detect';

/**
 * RuntimeContext provides functionality to switch between TensorFlow.js backends:
 * - 'webgl': GPU acceleration (faster, requires compatible GPU)
 * - 'wasm': CPU processing (more compatible, slower)
 * 
 * Usage:
 * 1. Wrap your app with <RuntimeProvider>
 * 2. Use useRuntime() hook to access runtime state and switching functions
 * 3. Models will automatically reload when backend changes
 * 
 * Browser Console Commands:
 * - window.checkRuntime() - Check current runtime
 * - window.switchToGPU() - Switch to GPU (WebGL)
 * - window.switchToCPU() - Switch to CPU (WebAssembly)
 */
const RuntimeContext = createContext();

export const useRuntime = () => {
  const context = useContext(RuntimeContext);
  if (!context) {
    throw new Error('useRuntime must be used within a RuntimeProvider');
  }
  return context;
};

export const RuntimeProvider = ({ children }) => {
  const [runtime, setRuntime] = useState('wasm'); // Back to WebAssembly as default now that we fixed the config
  const [isChangingBackend, setIsChangingBackend] = useState(false);

  const logRuntimeStatus = () => {
    const currentBackend = tf.getBackend();
    const runtimeType = runtime === 'webgl' ? 'GPU (WebGL)' : 'CPU (WebAssembly)';
    console.log(`🎯 Runtime: ${runtimeType} | Backend: ${currentBackend}`);
  };

  const switchRuntime = async (newRuntime) => {
    if (newRuntime === runtime) {
      return;
    }
    
    console.log(`🔄 Runtime: ${runtime} → ${newRuntime}`);
    
    // Stop all active detection loops before switching
    stopAllDetection();
    
    setIsChangingBackend(true);
    
    try {
      // Special handling for WASM backend
      if (newRuntime === 'wasm') {
        try {
          const wasmBackend = await import('@tensorflow/tfjs-backend-wasm');
          const wasmBasePath = window.location.origin + '/node_modules/@tensorflow/tfjs-backend-wasm/dist/';
          wasmBackend.setWasmPaths({
            'tfjs-backend-wasm.wasm': wasmBasePath + 'tfjs-backend-wasm.wasm',
            'tfjs-backend-wasm-simd.wasm': wasmBasePath + 'tfjs-backend-wasm-simd.wasm',  
            'tfjs-backend-wasm-threaded-simd.wasm': wasmBasePath + 'tfjs-backend-wasm-threaded-simd.wasm'
          });
        } catch (importError) {
          console.warn('⚠️ WASM configuration failed:', importError);
        }
      }
      
      await tf.setBackend(newRuntime);
      await tf.ready();
      
      // Reset detection ID counter for clean slate
      resetDetectionId();
      
      setRuntime(newRuntime);
      
      const runtimeLabel = newRuntime === 'webgl' ? 'GPU (WebGL)' : 
                          newRuntime === 'wasm' ? 'CPU (WebAssembly)' : 
                          newRuntime === 'cpu' ? 'CPU (Basic)' :
                          newRuntime.toUpperCase();
      console.log(`✅ Runtime switched to: ${runtimeLabel}`);
      
    } catch (error) {
      console.error(`❌ Runtime switch failed:`, error);
      
      // Enhanced fallback logic
      if (newRuntime === 'wasm') {
        try {
          await tf.setBackend('webgl');
          await tf.ready();
          resetDetectionId();
          setRuntime('webgl');
          console.log('✅ Fallback to WebGL');
        } catch (fallbackError) {
          try {
            await tf.setBackend('cpu');
            await tf.ready();
            resetDetectionId();
            setRuntime('cpu');
            console.log('✅ Fallback to CPU');
          } catch (cpuError) {
            console.error('❌ All backends failed');
          }
        }
      } else {
        try {
          await tf.setBackend(runtime);
          await tf.ready();
        } catch (stayError) {
          console.error('❌ Failed to maintain current backend');
        }
      }
    } finally {
      setIsChangingBackend(false);
    }
  };

  const getCurrentBackend = () => {
    return tf.getBackend();
  };

  const getRuntimeLabel = (runtime) => {
    switch (runtime) {
      case 'webgl':
        return 'GPU (WebGL)';
      case 'wasm':
        return 'CPU (WebAssembly)';
      case 'cpu':
        return 'CPU (Basic)';
      default:
        return runtime;
    }
  };

  // Initialize the backend on mount
  useEffect(() => {
    const initializeBackend = async () => {
      try {
        // Try WebAssembly first (new default)
        const wasmBackend = await import('@tensorflow/tfjs-backend-wasm');
        const wasmBasePath = window.location.origin + '/node_modules/@tensorflow/tfjs-backend-wasm/dist/';
        wasmBackend.setWasmPaths({
          'tfjs-backend-wasm.wasm': wasmBasePath + 'tfjs-backend-wasm.wasm',
          'tfjs-backend-wasm-simd.wasm': wasmBasePath + 'tfjs-backend-wasm-simd.wasm',
          'tfjs-backend-wasm-threaded-simd.wasm': wasmBasePath + 'tfjs-backend-wasm-threaded-simd.wasm'
        });
        
        await tf.setBackend('wasm');
        await tf.ready();
        setRuntime('wasm');
        console.log('✅ Runtime initialized: WebAssembly');
      } catch (wasmError) {
        try {
          // Fallback to WebGL
          await tf.setBackend('webgl');
          await tf.ready();
          setRuntime('webgl');
          console.log('✅ Runtime initialized: WebGL (fallback)');
        } catch (webglError) {
          try {
            // Final fallback to CPU
            await tf.setBackend('cpu');
            await tf.ready();
            setRuntime('cpu');
            console.log('✅ Runtime initialized: CPU (final fallback)');
          } catch (cpuError) {
            console.error('❌ Runtime initialization failed');
          }
        }
      }
    };

    initializeBackend();
  }, []);

  // Log runtime changes
  useEffect(() => {
    // Runtime change logging is handled in switchRuntime function
  }, [runtime]);

  // Expose global functions for browser console access
  useEffect(() => {
    let intervalId = null;

    // Global function to check current runtime
    window.checkRuntime = () => {
      logRuntimeStatus();
      return {
        runtime,
        backend: getCurrentBackend(),
        label: getRuntimeLabel(runtime),
        isChanging: isChangingBackend,
        memory: tf.memory()
      };
    };

    // Global function to switch to GPU
    window.switchToGPU = () => {
      switchRuntime('webgl');
    };

    // Global function to switch to CPU
    window.switchToCPU = () => {
      switchRuntime('wasm');
    };

    // Global function to switch to WebAssembly CPU
    window.switchToWASM = () => {
      switchRuntime('wasm');
    };

    // Global functions for Model Performance system
    window.setAmazingPerformance = () => {
      console.log('🚀 Setting Amazing Performance (GPU/WebGL)');
      switchRuntime('webgl');
    };

    window.setNormalPerformance = () => {
      console.log('⚡ Setting Normal Performance (CPU/WebAssembly)');
      switchRuntime('wasm');
    };

    window.getPerformanceLevel = () => {
      const level = runtime === 'webgl' ? 'Amazing (GPU)' : 
                   runtime === 'wasm' ? 'Normal (CPU)' : 
                   'Unknown';
      console.log(`🎯 Current Performance Level: ${level}`);
      return level;
    };

    // Global function to debug detection loops
    window.debugDetection = () => {
      console.group('🔍 Detection Debug Info');
      console.log(`⚙️ Current Backend: ${getCurrentBackend()}`);
      console.log(`🎯 Expected Runtime: ${runtime}`);
      console.log(`🔄 Is Changing Backend: ${isChangingBackend}`);
      console.log(`📊 Memory:`, tf.memory());
      
      // Check for video elements on the page
      const videos = document.querySelectorAll('video');
      console.log(`📹 Video elements found: ${videos.length}`);
      videos.forEach((video, index) => {
        const isPlaying = !video.paused && !video.ended;
        const source = video.src ? video.src.split('/').pop() : 'camera/webcam';
        console.log(`  Video ${index + 1}: ${source} - Playing: ${isPlaying}`);
      });
      
      console.groupEnd();
    };

    // Global function to verify runtime switch worked
    window.verifyRuntimeSwitch = () => {
      const expectedRuntime = runtime;
      const actualBackend = getCurrentBackend();
      const match = expectedRuntime === actualBackend;
      
      console.group('🔍 Runtime Switch Verification');
      console.log(`🎯 Expected Runtime: ${getRuntimeLabel(expectedRuntime)}`);
      console.log(`⚙️ Actual Backend: ${actualBackend}`);
      console.log(`✅ Match: ${match ? '✅ YES' : '❌ NO'}`);
      
      if (!match) {
        console.warn('⚠️ Runtime mismatch detected! Try switching again.');
      } else {
        console.log('🎉 Runtime switch successful!');
      }
      
      console.log(`📊 Memory:`, tf.memory());
      console.groupEnd();
      
      return { expectedRuntime, actualBackend, match };
    };

    // Global function to start periodic runtime monitoring
    window.startRuntimeMonitoring = (intervalSeconds = 10) => {
      if (intervalId) {
        console.log('🔄 Runtime monitoring already active');
        return;
      }
      
      console.log(`📊 Starting runtime monitoring (every ${intervalSeconds}s)`);
      intervalId = setInterval(() => {
        console.log(`⏰ Runtime Check - ${new Date().toLocaleTimeString()}`);
        logRuntimeStatus();
      }, intervalSeconds * 1000);
    };

    // Global function to stop periodic runtime monitoring
    window.stopRuntimeMonitoring = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
        console.log('⏹️ Runtime monitoring stopped');
      } else {
        console.log('ℹ️ Runtime monitoring not active');
      }
    };

    // Cleanup
    return () => {
      if (intervalId) clearInterval(intervalId);
      delete window.checkRuntime;
      delete window.switchToGPU;
      delete window.switchToCPU;
      delete window.switchToWASM;
      delete window.setAmazingPerformance;
      delete window.setNormalPerformance;
      delete window.getPerformanceLevel;
      delete window.verifyRuntimeSwitch;
      delete window.debugDetection;
      delete window.startRuntimeMonitoring;
      delete window.stopRuntimeMonitoring;
    };
  }, [runtime, isChangingBackend, switchRuntime]);

  const value = {
    runtime,
    switchRuntime,
    isChangingBackend,
    getCurrentBackend,
    getRuntimeLabel,
    logRuntimeStatus
  };

  return (
    <RuntimeContext.Provider value={value}>
      {children}
    </RuntimeContext.Provider>
  );
}; 