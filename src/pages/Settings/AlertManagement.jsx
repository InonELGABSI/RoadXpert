import { useAlerts } from "@/hooks/useAlerts.js";
import { detectionClasses, alertTypes } from "@/context/AlertsContext.jsx";
import { useRuntime } from "@/contexts/RuntimeContext.jsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Bell, Volume2, Square, Target, Globe, Settings, Zap, Cpu, Loader2, Monitor, Activity } from "lucide-react";
import * as tf from '@tensorflow/tfjs';
import { useState, useEffect } from 'react';

export default function AlertManagement() {
  const {
    regionOfInterest,
    alerts,
    handleRegionToggle,
    handleAlertToggle,
    toggleAllRegions,
    getActiveAlertsCount,
    getTotalActiveAlertsCount,
    getRoiEnabledCount,
    getConfiguredClassesCount,
    isUserEnabledForBox,
    isUserEnabledForFocus,
    isUserEnabledForVoice,
    isUserEnabledForRoi,
    sensitivity,
    setSensitivity,
    focusDuration,
    setFocusDuration
  } = useAlerts();

  const { runtime, switchRuntime, isChangingBackend, getRuntimeLabel } = useRuntime();

  // Model Performance state - maps performance levels to runtime backends
  const [modelPerformance, setModelPerformance] = useState('normal'); // Default to normal (WebAssembly)
  const [memoryInfo, setMemoryInfo] = useState(null);
  const [backendInfo, setBackendInfo] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false); // Track if we've initialized

  // Performance level mapping
  const performanceLevels = {
    unlimited: {
      runtime: 'webgl', // Enhanced mode for future
      label: 'Ultimate',
      description: 'Future enhanced GPU processing (currently same as Amazing)',
      details: 'WebGL backend with GPU acceleration - enhanced features coming soon',
      icon: Monitor,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      disabled: false
    },
    amazing: {
      runtime: 'webgl',
      label: 'Amazing',
      description: 'High-speed GPU processing for real-time detection',
      details: 'WebGL backend with GPU acceleration - fastest inference speed',
      icon: Zap,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      disabled: false
    },
    normal: {
      runtime: 'wasm',
      label: 'Normal',
      description: 'Reliable CPU processing with WebAssembly optimization',
      details: 'WebAssembly backend with CPU processing - balanced performance',
      icon: Cpu,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      disabled: false
    }
  };

  // Update memory info periodically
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
    const interval = setInterval(updateInfo, 2000);
    return () => clearInterval(interval);
  }, [runtime]);

  // Initialize model performance based on current runtime (only on mount)
  useEffect(() => {
    if (!isInitialized && runtime) {
      // First, try to get the saved performance level from localStorage
      const savedPerformanceLevel = localStorage.getItem('modelPerformanceLevel');
      
      if (savedPerformanceLevel && performanceLevels[savedPerformanceLevel]) {
        // Check if the saved level matches the current runtime
        const savedLevelRuntime = performanceLevels[savedPerformanceLevel].runtime;
        
        if (savedLevelRuntime === runtime) {
          // The saved performance level matches current runtime, use it
          console.log(`🔄 Restoring saved performance level: ${savedPerformanceLevel}`);
          setModelPerformance(savedPerformanceLevel);
        } else {
          // The saved level doesn't match current runtime, find a matching one
          const matchingLevel = Object.keys(performanceLevels).find(
            level => performanceLevels[level].runtime === runtime && !performanceLevels[level].disabled
          );
          
          if (matchingLevel) {
            console.log(`🔄 Runtime changed, updating performance level: ${runtime} → ${matchingLevel}`);
            setModelPerformance(matchingLevel);
            localStorage.setItem('modelPerformanceLevel', matchingLevel);
          }
        }
      } else {
        // No saved level, find a matching one for current runtime
        const matchingLevel = Object.keys(performanceLevels).find(
          level => performanceLevels[level].runtime === runtime && !performanceLevels[level].disabled
        );
        
        if (matchingLevel && matchingLevel !== modelPerformance) {
          console.log(`🔄 Initializing performance level to match runtime: ${runtime} → ${matchingLevel}`);
          setModelPerformance(matchingLevel);
          localStorage.setItem('modelPerformanceLevel', matchingLevel);
        }
      }
      setIsInitialized(true);
    }
  }, [runtime, isInitialized, modelPerformance, performanceLevels]);

  // Handle performance level change
  const handlePerformanceChange = async (newPerformance) => {
    if (newPerformance === 'unlimited') {
      console.log('🚀 Ultimate performance mode selected! Currently uses same GPU processing as Amazing. Enhanced features coming soon!');
      // Allow it to continue and use webgl like Amazing
    }

    const targetRuntime = performanceLevels[newPerformance].runtime;
    const currentLevel = performanceLevels[modelPerformance]?.label;
    const newLevel = performanceLevels[newPerformance]?.label;
    
    console.log(`🎯 Performance Level Change: ${currentLevel} → ${newLevel}`);
    console.log(`⚙️ Runtime Backend: ${runtime} → ${targetRuntime}`);
    
    setModelPerformance(newPerformance);
    
    // Save the performance level selection to localStorage
    localStorage.setItem('modelPerformanceLevel', newPerformance);
    console.log(`💾 Saved performance level to localStorage: ${newPerformance}`);
    
    if (targetRuntime !== runtime) {
      console.log(`🔄 Switching backend from ${runtime} to ${targetRuntime}...`);
      await switchRuntime(targetRuntime);
    } else {
      console.log(`✅ Performance level updated (backend unchanged: ${runtime})`);
    }
  };

  // Helper function to get readable runtime label
  const getBackendLabel = (runtime) => {
    switch (runtime) {
      case 'webgl':
        return 'WebGL (GPU)';
      case 'wasm':
        return 'WebAssembly (CPU)';
      case 'cpu':
        return 'CPU (Fallback)';
      default:
        return runtime || 'Loading...';
    }
  };

  // Helper function to check if an alert type is enabled for a class
  const isAlertEnabled = (detectionClass, alertType) => {
    switch (alertType.id) {
      case 'box':
        return isUserEnabledForBox(detectionClass.hebrewName);
      case 'voice':
        return isUserEnabledForVoice(detectionClass.hebrewName);
      case 'focus':
        return isUserEnabledForFocus(detectionClass.hebrewName);
      default:
        return false;
    }
  };

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-gray-600">
            Configure model performance, detection alerts and regions of interest
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Bell className="w-4 h-4" />
          {getTotalActiveAlertsCount()} Active Alerts
        </Badge>
      </div>


      {/* Model Performance Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Model Performance
          </CardTitle>
          <CardDescription>
            Choose your processing mode to optimize speed and system resources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <RadioGroup 
              value={modelPerformance} 
              onValueChange={handlePerformanceChange}
              className="grid grid-cols-1 gap-3"
            >
              {Object.entries(performanceLevels).map(([key, level]) => {
                const IconComponent = level.icon;
                const isSelected = modelPerformance === key;
                const isChanging = isChangingBackend && modelPerformance === key;
                
                return (
                  <div key={key} className={`relative rounded-lg border-2 p-4 cursor-pointer transition-all ${
                    isSelected 
                      ? `${level.borderColor} ${level.bgColor}` 
                      : 'border-gray-200 hover:border-gray-300'
                  } ${level.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem 
                        value={key} 
                        id={key}
                        disabled={level.disabled || isChangingBackend}
                        className="mt-1"
                      />
                      <Label htmlFor={key} className="flex-1 cursor-pointer">
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${level.bgColor}`}>
                              {isChanging ? (
                                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                              ) : (
                                <IconComponent className={`w-5 h-5 ${level.color}`} />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">{level.label}</span>
                                {key === 'unlimited' && (
                                  <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                                    Enhanced
                                  </Badge>
                                )}
                                {isSelected && (
                                  <Badge variant="secondary" className="text-xs">
                                    Active
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{level.description}</p>
                            </div>
                          </div>
                        </div>
                      </Label>
                    </div>
                  </div>
                );
              })}
            </RadioGroup>

            {/* System Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Current Setup</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Backend:</span>
                    <span className="font-medium">{getBackendLabel(runtime)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mode:</span>
                    <span className="font-medium">{performanceLevels[modelPerformance]?.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status:</span>
                    <Badge variant={isChangingBackend ? "secondary" : "default"} className="text-xs">
                      {isChangingBackend ? "Switching..." : "Ready"}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm mb-2">Memory Usage</h4>
                <div className="space-y-1 text-sm">
                  {memoryInfo ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tensors:</span>
                        <span className="font-medium">{memoryInfo.numTensors}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Memory:</span>
                        <span className="font-medium">{Math.round(memoryInfo.numBytes / 1024 / 1024)}MB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">GPU:</span>
                        <span className="font-medium">{runtime === 'webgl' ? 'Active' : 'Inactive'}</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-muted-foreground">Loading...</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sensitivity Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Detection Sensitivity
          </CardTitle>
          <CardDescription>
            Adjust the confidence threshold for object detection (20% - 90%)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Sensitivity: {Math.round(sensitivity * 100)}%
                </Label>
                <p className="text-sm text-muted-foreground">
                  Higher values = fewer but more confident detections
                </p>
              </div>
              <Badge variant="outline" className="ml-4">
                {sensitivity < 0.4 ? "High Sensitivity" : 
                 sensitivity < 0.7 ? "Medium Sensitivity" : "Low Sensitivity"}
              </Badge>
            </div>
            <div className="px-3">
              <Slider
                value={[sensitivity]}
                onValueChange={(value) => setSensitivity(value[0])}
                max={0.9}
                min={0.2}
                step={0.05}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>20% - More detections</span>
                <span>90% - Fewer, confident detections</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Focus Duration Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Focus Duration
          </CardTitle>
          <CardDescription>
            Control how long focus highlights stay visible (1s, 2s, 3s, or always on)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Duration: {focusDuration === 4 ? 'Always On' : `${focusDuration}s`}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {focusDuration === 4 ? 'Focus stays active until object leaves' : 
                   `Focus highlights show for ${focusDuration} second${focusDuration > 1 ? 's' : ''} then fade`}
                </p>
              </div>
              <Badge variant="outline" className="ml-4">
                {focusDuration === 4 ? "Always On" : 
                 focusDuration === 1 ? "Quick Focus" : 
                 focusDuration === 2 ? "Medium Focus" : "Long Focus"}
              </Badge>
            </div>
            <div className="px-3">
              <Slider
                value={[focusDuration]}
                onValueChange={(value) => setFocusDuration(value[0])}
                max={4}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>1s</span>
                <span>2s</span>
                <span>3s</span>
                <span>Always</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Global Region of Interest Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Region of Interest
          </CardTitle>
          <CardDescription>
            Enable region-based detection for specific areas in the camera view
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Global ROI Control</Label>
              <p className="text-sm text-muted-foreground">
                Toggle region of interest for all detection classes
              </p>
            </div>
            <Switch
              checked={detectionClasses.every(
                (cls) => regionOfInterest[cls.id]
              )}
              onCheckedChange={toggleAllRegions}
            />
          </div>
        </CardContent>
      </Card>

      {/* Detection Classes Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {detectionClasses.map((detectionClass) => (
          <Card key={detectionClass.id} className="relative">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{detectionClass.icon}</div>
                  <div>
                    <CardTitle className="text-lg">
                      {detectionClass.name}
                    </CardTitle>
                    <Badge className={detectionClass.color} variant="secondary">
                      Class {detectionClass.id}
                    </Badge>
                  </div>
                </div>
                {getActiveAlertsCount(detectionClass.id) > 0 && (
                  <Badge variant="default" className="bg-green-500">
                    {getActiveAlertsCount(detectionClass.id)} Active
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Region of Interest Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-gray-600" />
                  <Label className="text-sm font-medium">
                    Region of Interest
                  </Label>
                </div>
                <Switch
                  checked={regionOfInterest[detectionClass.id] || false}
                  onCheckedChange={() => handleRegionToggle(detectionClass.id)}
                />
              </div>

              <Separator />

              {/* Alert Types */}
              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-700">
                  Alert Types
                </Label>
                {alertTypes.map((alertType) => {
                  const IconComponent = alertType.icon === "Square" ? Square : 
                                       alertType.icon === "Volume2" ? Volume2 : 
                                       alertType.icon === "Target" ? Target : Square;
                  const isActive = isAlertEnabled(detectionClass, alertType);

                  return (
                    <div
                      key={alertType.id}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <IconComponent
                          className={`w-4 h-4 ${
                            isActive ? "text-blue-600" : "text-gray-400"
                          }`}
                        />
                        <div>
                          <Label className="text-sm font-medium">
                            {alertType.name}
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            {alertType.description}
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={isActive}
                        onCheckedChange={() =>
                          handleAlertToggle(detectionClass.id, alertType.id)
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration Summary</CardTitle>
          <CardDescription>Overview of current alert settings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="p-4 text-center rounded-lg bg-blue-50">
              <div className="text-2xl font-bold text-blue-600">
                {getRoiEnabledCount()}
              </div>
              <div className="text-sm text-blue-800">ROI Enabled</div>
            </div>
            <div className="p-4 text-center rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">
                {getTotalActiveAlertsCount()}
              </div>
              <div className="text-sm text-green-800">Active Alerts</div>
            </div>
            <div className="p-4 text-center rounded-lg bg-purple-50">
              <div className="text-2xl font-bold text-purple-600">
                {getConfiguredClassesCount()}
              </div>
              <div className="text-sm text-purple-800">Classes Configured</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
