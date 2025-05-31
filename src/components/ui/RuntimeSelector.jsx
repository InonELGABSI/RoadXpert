import React, { useState, useEffect } from 'react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useRuntime } from '@/contexts/RuntimeContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cpu, Zap, Loader2, Activity, Monitor } from 'lucide-react';
import * as tf from '@tensorflow/tfjs';

const RuntimeSelector = ({ compact = false, showDebugInfo = false }) => {
  const { runtime, switchRuntime, isChangingBackend, getRuntimeLabel } = useRuntime();
  const [memoryInfo, setMemoryInfo] = useState(null);
  const [backendInfo, setBackendInfo] = useState(null);

  // Update memory and backend info periodically
  useEffect(() => {
    const updateInfo = () => {
      try {
        setMemoryInfo(tf.memory());
        setBackendInfo({
          current: tf.getBackend(),
          available: ['wasm', 'webgl']
        });
      } catch (error) {
        console.error('Error getting TensorFlow info:', error);
      }
    };

    updateInfo();
    const interval = setInterval(updateInfo, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [runtime]);

  const handleRuntimeChange = (newRuntime) => {
    console.log(`🎯 User requested runtime change to: ${newRuntime}`);
    switchRuntime(newRuntime);
  };

  const handleCheckRuntime = () => {
    if (window.checkRuntime) {
      window.checkRuntime();
    } else {
      console.log('checkRuntime function not available');
    }
  };

  const content = (
    <>
      <RadioGroup 
        value={runtime} 
        onValueChange={handleRuntimeChange}
        disabled={isChangingBackend}
        className="space-y-4"
      >
        <div className="flex items-center space-x-3 p-3 rounded-lg border transition-colors hover:bg-accent">
          <RadioGroupItem value="wasm" id="wasm" />
          <div className="flex items-center space-x-2 flex-1">
            <Cpu className="h-4 w-4 text-blue-500" />
            <Label htmlFor="wasm" className="flex-1 cursor-pointer">
              <div className="font-medium">CPU (WebAssembly)</div>
              <div className="text-sm text-muted-foreground">
                Enhanced CPU processing with WebAssembly
              </div>
            </Label>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 p-3 rounded-lg border transition-colors hover:bg-accent">
          <RadioGroupItem value="webgl" id="webgl" />
          <div className="flex items-center space-x-2 flex-1">
            <Zap className="h-4 w-4 text-green-500" />
            <Label htmlFor="webgl" className="flex-1 cursor-pointer">
              <div className="font-medium">GPU (WebGL)</div>
              <div className="text-sm text-muted-foreground">
                Fastest processing, requires compatible GPU
              </div>
            </Label>
          </div>
        </div>
      </RadioGroup>
      
      {isChangingBackend && (
        <div className="flex items-center justify-center gap-2 mt-4 p-3 bg-muted rounded-lg">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Switching backend...</span>
        </div>
      )}
      
      <div className="mt-4 space-y-3">
        <div className="p-3 bg-muted rounded-lg">
          <div className="text-sm">
            <strong>Current:</strong> {getRuntimeLabel(runtime)}
          </div>
          {backendInfo && (
            <div className="text-xs text-muted-foreground mt-1">
              TensorFlow.js Backend: {backendInfo.current}
            </div>
          )}
        </div>

        {/* Debug Information */}
        {showDebugInfo && memoryInfo && (
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Monitor className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">Debug Info</span>
            </div>
            <div className="text-xs space-y-1 text-blue-700">
              <div>Tensors: {memoryInfo.numTensors}</div>
              <div>Bytes: {(memoryInfo.numBytes / 1024 / 1024).toFixed(2)} MB</div>
              <div>Data Buffers: {memoryInfo.numDataBuffers}</div>
            </div>
          </div>
        )}

        {/* Console Check Button */}
        <button
          onClick={handleCheckRuntime}
          className="w-full p-2 text-xs bg-gray-100 hover:bg-gray-200 rounded border transition-colors flex items-center justify-center gap-2"
        >
          <Activity className="h-3 w-3" />
          Check Runtime in Console
        </button>
      </div>
    </>
  );

  // If compact mode, return just the content without the outer card
  if (compact) {
    return content;
  }

  // Default mode with card wrapper
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Runtime Selection
        </CardTitle>
        <CardDescription>
          Choose between GPU acceleration or CPU processing
        </CardDescription>
      </CardHeader>
      <CardContent>
        {content}
      </CardContent>
    </Card>
  );
};

export default RuntimeSelector; 