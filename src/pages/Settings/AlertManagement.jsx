import { useAlerts } from "@/hooks/useAlerts.js";
import { detectionClasses, alertTypes } from "@/context/AlertsContext.jsx";
import { useRuntime } from "@/contexts/RuntimeContext.jsx";
import { stopAllDetection } from "@/utils/detect";
import { VoiceModeSelector } from "@/components/ui/VoiceModeSelector";
import { classToRoiTypeMap } from "@/alerts/roiMap";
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
import {
  Bell,
  Volume2,
  Square,
  Target,
  Globe,
  Settings,
  Zap,
  Cpu,
  Loader2,
  Monitor,
  Activity,
  Car,
  ChevronDown,
  ChevronUp,
  Rocket,
} from "lucide-react";
import * as tf from "@tensorflow/tfjs";
import { useState, useEffect, useMemo } from "react";
import { useLocation } from "@/contexts/LocationContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
    isUserEnabledForVoiceDropDown,
    isUserEnabledForRoi,
    sensitivity,
    setSensitivity,
    focusDuration,
    setFocusDuration,
    roiVisibility,
    setRoiVisibility,
    alertTimeout,
    setAlertTimeout,
    isBoxEnabled,
    isVoiceEnabled,
    isFocusEnabled,
    toggleBoxForAll,
    toggleVoiceForAll,
    toggleFocusForAll,
    toggleBoxForClass,
    toggleVoiceForClass,
    toggleFocusForClass,
    toggleRegionForClass,
  } = useAlerts();

  const { runtime, switchRuntime, isChangingBackend, getRuntimeLabel } =
    useRuntime();

  // Location context for GPS tracking and movement detection
  const {
    isMovementTrackingEnabled,
    currentSpeed,
    isUserOnMove,
    locationError,
    gpsAccuracy,
    isIncognitoMode,
    toggleMovementTracking,
    speedThreshold,
  } = useLocation();

  // Collapsible sections state
  const [collapsedSections, setCollapsedSections] = useState({
    modelPerformance: true,
    sensitivity: true,
    movement: true,
    focusDuration: true,
    alertTimeout: true,
    regionOfInterest: true,
    detectionClasses: true,
  });

  // Helper function to toggle section collapse
  const toggleSection = (sectionKey) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  };

  // Mobile tooltip state for sensitivity slider
  const [showMobileTooltip, setShowMobileTooltip] = useState(false);

  // Model Performance state - maps performance levels to runtime backends
  const [modelPerformance, setModelPerformance] = useState("normal"); // Default to normal (WebAssembly)
  const [memoryInfo, setMemoryInfo] = useState(null);
  const [backendInfo, setBackendInfo] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false); // Track if we've initialized
  const [performanceData, setPerformanceData] = useState({
    fps: 0,
    frame_runtime: 0,
    inferenceTime: 0,
    isActive: false,
  });

  // Better mobile detection function
  const isTouchDevice = () => {
    return (
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      navigator.msMaxTouchPoints > 0
    );
  };

  // Performance level mapping - using useMemo to avoid initialization order issues
  const performanceLevels = useMemo(
    () => ({
      unlimited: {
        runtime: "webgl", // Enhanced mode for future
        label: "Ultimate",
        description: "Future powerful GPU processing up to the device limits",
        details:
          "WebGL backend with GPU acceleration - enhanced features coming soon",
        icon: Rocket,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
        disabled: false,
        maxFps: null, // Unlimited FPS
      },
      amazing: {
        runtime: "webgl",
        label: "Amazing",
        description:
          "High-speed GPU processing with 15 FPS limit for battery efficiency",
        details:
          "WebGL backend with GPU acceleration - fastest inference speed with consistent 15 FPS limit",
        icon: Zap,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        disabled: false,
        maxFps: 15, // Always 15 FPS limit for Amazing mode
      },
      normal: {
        runtime: "wasm",
        label: "Normal",
        description: "Reliable CPU processing with WebAssembly optimization",
        details:
          "WebAssembly backend with CPU processing - balanced performance",
        icon: Cpu,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        disabled: false,
        maxFps: null, // Conservative FPS for CPU mode
      },
    }),
    []
  );

  // Update memory info periodically
  useEffect(() => {
    const updateInfo = () => {
      try {
        setMemoryInfo(tf.memory());
        setBackendInfo({
          current: tf.getBackend(),
          available: ["wasm", "webgl"],
        });

        // Load historical FPS data for current runtime
        const loadHistoricalFps = () => {
          try {
            const history = JSON.parse(
              localStorage.getItem("fpsHistory") || "[]"
            );
            console.log("🔍 Loading FPS history from localStorage:", history);

            // Debug: Show what we're comparing
            console.log(`🔍 Comparing runtime values:`);
            console.log(`  - RuntimeContext.runtime: "${runtime}"`);
            console.log(`  - tf.getBackend(): "${tf.getBackend()}"`);
            if (history.length > 0) {
              console.log(`  - Sample entry.runtime: "${history[0].runtime}"`);
            }

            // Use tf.getBackend() for filtering since that's what was used when saving
            const currentBackend = tf.getBackend();
            const currentRuntimeHistory = history.filter(
              (entry) => entry.runtime === currentBackend
            );
            console.log(
              `🎯 Filtered history for backend ${currentBackend}:`,
              currentRuntimeHistory
            );

            if (currentRuntimeHistory.length > 0) {
              const avgFps =
                currentRuntimeHistory.reduce(
                  (sum, entry) => sum + entry.fps,
                  0
                ) / currentRuntimeHistory.length;
              const avgFrameTime =
                currentRuntimeHistory.reduce(
                  (sum, entry) => sum + entry.frameRuntime,
                  0
                ) / currentRuntimeHistory.length;

              console.log(
                `📊 Calculated averages - FPS: ${avgFps.toFixed(
                  2
                )}, Frame Time: ${avgFrameTime.toFixed(2)}`
              );

              setPerformanceData({
                fps: avgFps.toFixed(2),
                frame_runtime: avgFrameTime.toFixed(2),
                sampleCount: currentRuntimeHistory.length,
                runtime: runtime,
                isActive: true,
                isHistorical: true,
              });
            } else {
              console.log(
                `⚠️ No FPS history found for backend: ${currentBackend}`
              );
              setPerformanceData((prev) => ({
                ...prev,
                isActive: false,
                isHistorical: false,
              }));
            }
          } catch (error) {
            console.error("Error loading FPS history:", error);
          }
        };

        loadHistoricalFps();

        // Also check for live data if available
        if (
          window.globalPerformanceData &&
          window.globalPerformanceData.runtime === runtime
        ) {
          const age = Date.now() - window.globalPerformanceData.lastUpdated;
          if (age < 10000) {
            // If data is less than 10 seconds old
            setPerformanceData((prev) => ({
              ...prev,
              ...window.globalPerformanceData,
              isActive: true,
              isHistorical: false,
            }));
          }
        }
      } catch (error) {
        console.error("Error getting TensorFlow info:", error);
      }
    };

    updateInfo();
    const interval = setInterval(updateInfo, 2000);
    return () => clearInterval(interval);
  }, [runtime]);

  // Initialize model performance based on current runtime (only on mount)
  useEffect(() => {
    const initializePerformanceLevel = async () => {
      if (!isInitialized && runtime) {
        // First, check what runtime is actually running
        const actualBackend = tf.getBackend();
        console.log(
          `🔍 Initialization Check - Context Runtime: ${runtime}, Actual Backend: ${actualBackend}`
        );

        // Check if RuntimeContext is out of sync with actual backend
        if (runtime !== actualBackend) {
          console.log(
            `⚠️ RuntimeContext mismatch detected! Context: ${runtime}, Actual: ${actualBackend}`
          );
          console.log(`🔄 Syncing RuntimeContext to match actual backend...`);

          // Update RuntimeContext to match actual backend
          try {
            await switchRuntime(actualBackend);
            console.log(`✅ RuntimeContext synced to: ${actualBackend}`);
          } catch (error) {
            console.warn(`❌ Failed to sync RuntimeContext:`, error);
          }
        }

        // Find the performance level that matches the actual running backend
        const actualMatchingLevel = Object.keys(performanceLevels).find(
          (level) =>
            performanceLevels[level].runtime === actualBackend &&
            !performanceLevels[level].disabled
        );

        // Try to get the saved performance level from localStorage
        const savedPerformanceLevel = localStorage.getItem(
          "modelPerformanceLevel"
        );

        if (savedPerformanceLevel && performanceLevels[savedPerformanceLevel]) {
          const savedLevelRuntime =
            performanceLevels[savedPerformanceLevel].runtime;

          // Check if the saved level matches the actual runtime
          if (savedLevelRuntime === actualBackend) {
            // Perfect match - use the saved preference
            console.log(
              `✅ Saved performance level matches actual runtime: ${savedPerformanceLevel} (${actualBackend})`
            );
            setModelPerformance(savedPerformanceLevel);
          } else {
            // Mismatch - the system fell back to a different runtime
            console.log(`⚠️ Runtime mismatch detected!`);
            console.log(
              `   Saved: ${savedPerformanceLevel} (${savedLevelRuntime})`
            );
            console.log(`   Actual: ${actualMatchingLevel} (${actualBackend})`);

            if (actualMatchingLevel) {
              // Update to match actual runtime
              console.log(
                `🔄 Updating UI to match actual runtime: ${actualMatchingLevel}`
              );
              setModelPerformance(actualMatchingLevel);
              localStorage.setItem(
                "modelPerformanceLevel",
                actualMatchingLevel
              );
            }
          }
        } else if (actualMatchingLevel) {
          // No saved preference, set based on actual runtime
          console.log(
            `🔄 No saved preference, setting based on actual runtime: ${actualMatchingLevel}`
          );
          setModelPerformance(actualMatchingLevel);
          localStorage.setItem("modelPerformanceLevel", actualMatchingLevel);
        }

        setIsInitialized(true);
      }
    };

    initializePerformanceLevel();
  }, [runtime, isInitialized, performanceLevels, switchRuntime]);

  // Handle performance level change
  const handlePerformanceChange = async (newPerformance) => {
    if (newPerformance === "unlimited") {
      console.log(
        "🚀 Ultimate performance mode selected! Currently uses same GPU processing as Amazing. Enhanced features coming soon!"
      );
      // Allow it to continue and use webgl like Amazing
    }

    const targetRuntime = performanceLevels[newPerformance].runtime;
    const currentLevel = performanceLevels[modelPerformance]?.label;
    const newLevel = performanceLevels[newPerformance]?.label;

    console.log(`🎯 Performance Level Change: ${currentLevel} → ${newLevel}`);
    console.log(`⚙️ Runtime Backend: ${runtime} → ${targetRuntime}`);

    setModelPerformance(newPerformance);

    // Save the performance level selection to localStorage
    localStorage.setItem("modelPerformanceLevel", newPerformance);
    console.log(
      `💾 Saved performance level to localStorage: ${newPerformance}`
    );

    if (targetRuntime !== runtime) {
      console.log(
        `🔄 Switching backend from ${runtime} to ${targetRuntime}...`
      );
      await switchRuntime(targetRuntime);
    } else {
      console.log(
        `✅ Performance level updated (backend unchanged: ${runtime})`
      );
    }
  };

  // Helper function to get readable runtime label
  const getBackendLabel = (runtime) => {
    switch (runtime) {
      case "webgl":
        return "WebGL (GPU)";
      case "wasm":
        return "WebAssembly (CPU)";
      case "cpu":
        return "CPU (Fallback)";
      default:
        return runtime || "Loading...";
    }
  };

  // Helper function to check if an alert type is enabled for a class
  const isAlertEnabled = (detectionClass, alertType) => {
    const alertKey = `${detectionClass.id}-${alertType.id}`;
    const isEnabled = alerts[alertKey] === true;

    // Log the current state for debugging
    console.log(`🔍 Checking alert state: ${alertKey} = ${isEnabled}`);

    return isEnabled;
  };

  // Helper function to get ROI area label for a detection class
  const getRoiAreaForClass = (detectionClass) => {
    // Try both English and Hebrew names to find the ROI area
    const englishName = detectionClass.englishName;
    const hebrewName = detectionClass.hebrewName;

    const roiType =
      classToRoiTypeMap[englishName] || classToRoiTypeMap[hebrewName];

    if (roiType === "topScreen") {
      return " (top screen)";
    } else if (roiType === "pathway") {
      return " (path)";
    }

    return ""; // Return empty string if no mapping found
  };

  // Effect to stop all detection when the component mounts
  useEffect(() => {
    stopAllDetection();
  }, []);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-1 text-gray-600">
            Configure model performance, detection alerts and regions of
            interest
          </p>
        </div>
        <div className="flex items-center gap-1 px-1 py-0 border-2 border-green-200 rounded-lg bg-blue-50">
          <Bell className="w-10 h-10 text-green-600 sm:w-12 sm:h-12" />
          <div className="flex items-center gap-1">
            <span className="mr-1 text-2xl font-bold text-green-700">
              {getTotalActiveAlertsCount()}
            </span>
            <span className="text-sm font-medium text-green-600">
              Active Alerts
            </span>
          </div>
        </div>
      </div>

      {/* Model Performance Control */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("modelPerformance")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Monitor className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Model Performance</CardTitle>
                <CardDescription>
                  Choose between different processing backends -{" "}
                  {getRuntimeLabel(runtime)} active
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="flex items-center gap-2 text-xs"
              >
                {(() => {
                  const currentLevel = performanceLevels[modelPerformance];
                  const IconComponent = currentLevel?.icon || Monitor;
                  return (
                    <>
                      <IconComponent
                        className={`w-4 h-4 ${
                          currentLevel?.color || "text-gray-600"
                        }`}
                      />
                      {currentLevel?.label || "Loading..."}
                    </>
                  );
                })()}
              </Badge>
              {collapsedSections.modelPerformance ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.modelPerformance && (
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
                  const isChanging =
                    isChangingBackend && modelPerformance === key;

                  return (
                    <div
                      key={key}
                      className={`relative rounded-lg border-2 p-4 cursor-pointer transition-all ${
                        isSelected
                          ? `${level.borderColor} ${level.bgColor}`
                          : "border-gray-200 hover:border-gray-300"
                      } ${
                        level.disabled ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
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
                              <div
                                className={`p-2 rounded-lg ${level.bgColor}`}
                              >
                                {isChanging ? (
                                  <Loader2 className="w-8 h-8 text-blue-600 sm:w-7 sm:h-7 animate-spin" />
                                ) : (
                                  <IconComponent
                                    className={`w-8 h-8 sm:w-7 sm:h-7 ${level.color}`}
                                  />
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold">
                                    {level.label}
                                  </span>
                                  {isSelected && (
                                    <Badge
                                      variant="secondary"
                                      className="text-xs"
                                    >
                                      Active
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {level.description}
                                </p>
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
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 text-sm font-medium">Current Setup</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Backend:</span>
                      <span className="font-medium">
                        {getBackendLabel(runtime)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mode:</span>
                      <span className="font-medium">
                        {performanceLevels[modelPerformance]?.label}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={isChangingBackend ? "secondary" : "default"}
                        className="text-xs"
                      >
                        {isChangingBackend ? "Switching..." : "Ready"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gray-50">
                  <h4 className="mb-2 text-sm font-medium">Memory Usage</h4>
                  <div className="space-y-1 text-sm">
                    {memoryInfo ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Tensors:
                          </span>
                          <span className="font-medium">
                            {memoryInfo.numTensors}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Memory:</span>
                          <span className="font-medium">
                            {Math.round(memoryInfo.numBytes / 1024 / 1024)}MB
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">GPU:</span>
                          <span className="font-medium">
                            {runtime === "webgl" ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-muted-foreground">Loading...</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="p-4 border border-blue-200 rounded-lg bg-gradient-to-r from-blue-50 to-green-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-blue-900">
                    Historical Performance Data
                  </h4>
                  <Badge
                    variant="secondary"
                    className="text-xs text-blue-700 bg-blue-100"
                  >
                    Detection Paused
                  </Badge>
                </div>
                <p className="mb-3 text-xs text-blue-600">
                  Live detection is paused while in settings. Data shown
                  reflects recent performance.
                </p>
                <div className="space-y-1 text-sm">
                  {performanceData.isActive ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Avg FPS:</span>
                        <span className="font-medium text-green-700">
                          {performanceData.fps}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Avg Frame Time:</span>
                        <span className="font-medium text-green-700">
                          {performanceData.frame_runtime}ms
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-700">Quality:</span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            parseFloat(performanceData.fps) >= 20
                              ? "bg-green-100 text-green-700"
                              : parseFloat(performanceData.fps) >= 10
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {parseFloat(performanceData.fps) >= 20
                            ? "Excellent"
                            : parseFloat(performanceData.fps) >= 10
                            ? "Good"
                            : "Poor"}
                        </Badge>
                      </div>
                      {performanceData.sampleCount && (
                        <div className="flex justify-between">
                          <span className="text-blue-700">Samples:</span>
                          <span className="font-medium text-blue-600">
                            {performanceData.sampleCount}/10
                            {performanceData.isHistorical && (
                              <span className="ml-1 text-xs text-blue-500">
                                (saved)
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-2 text-center text-blue-600">
                      <span className="text-sm">
                        No performance data for {getBackendLabel(runtime)}
                      </span>
                      <br />
                      <span className="text-xs text-blue-500">
                        Start detection to collect FPS data
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Sensitivity Control */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("sensitivity")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Detection Sensitivity</CardTitle>
                <CardDescription>
                  Adjust the confidence threshold for object detection (20% -
                  90%)
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {Math.round(sensitivity * 100)}%
              </Badge>
              {collapsedSections.sensitivity ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.sensitivity && (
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
                  {sensitivity < 0.4
                    ? "High Sensitivity"
                    : sensitivity < 0.7
                    ? "Medium Sensitivity"
                    : "Low Sensitivity"}
                </Badge>
              </div>
              <div className="px-3">
                <TooltipProvider>
                  <div className="relative">
                    <Slider
                      value={[sensitivity]}
                      onValueChange={(value) => setSensitivity(value[0])}
                      max={0.9}
                      min={0.2}
                      step={0.05}
                      className="w-full"
                    />
                    {/* Recommended threshold indicator */}
                    <button
                      className="absolute z-10 flex items-center justify-center w-6 h-6 transition-colors -translate-y-1/2 bg-yellow-400 border-2 border-yellow-600 rounded-full shadow-lg cursor-pointer top-1/2 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 touch-manipulation"
                      style={{
                        left: `calc(${
                          ((0.3 - 0.2) / (0.9 - 0.2)) * 100
                        }% - 12px)`, // 12px is half of 24px width to center the dot
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        // If slider is not at 30%, move it there
                        if (Math.abs(sensitivity - 0.3) > 0.025) {
                          // Allow small tolerance
                          setSensitivity(0.3);
                        } else {
                          // If already at 30%, show mobile-friendly tooltip
                          setShowMobileTooltip(true);
                          setTimeout(() => setShowMobileTooltip(false), 3000); // Auto-hide after 3 seconds
                        }
                      }}
                      onTouchStart={(e) => {
                        // Prevent scrolling when touching the button
                        e.stopPropagation();
                      }}
                      type="button"
                      aria-label="Recommended 30% threshold - tap to set or view info"
                    >
                      <div className="w-2 h-2 bg-yellow-800 rounded-full" />
                    </button>
                  </div>
                </TooltipProvider>

                {/* Mobile tooltip for recommendation */}
                {showMobileTooltip && (
                  <>
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 z-40 bg-black bg-opacity-20"
                      onClick={() => setShowMobileTooltip(false)}
                    />

                    {/* Tooltip */}
                    <div className="fixed z-50 max-w-sm p-4 mx-auto text-white -translate-y-1/2 bg-yellow-500 rounded-lg shadow-xl inset-x-4 top-1/2 animate-in fade-in-0 slide-in-from-top-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-semibold">
                            💡 Recommended: 30%
                          </div>
                          <div className="mt-1 text-sm">
                            Optimal balance for detection accuracy
                          </div>
                        </div>
                        <button
                          onClick={() => setShowMobileTooltip(false)}
                          className="flex-shrink-0 p-1 ml-2 transition-colors rounded-full hover:bg-yellow-600"
                          aria-label="Close tooltip"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  <span>20%</span>
                  <span>90%</span>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Movement Tracking */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("movement")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Car className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Movement Tracking</CardTitle>
                <CardDescription>
                  GPS-based movement detection for voice and focus alerts while
                  driving
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {isMovementTrackingEnabled ? "Enabled" : "Disabled"}
              </Badge>
              {collapsedSections.movement ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.movement && (
          <CardContent className="space-y-4">
            {/* Single Movement-Based Alerts Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Movement-Based Alerts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Enable GPS tracking and voice/focus alerts that activate only
                  when moving faster than {speedThreshold} km/h
                </p>
              </div>
              <Switch
                checked={isMovementTrackingEnabled}
                onCheckedChange={toggleMovementTracking}
              />
            </div>

            {/* Incognito Mode Warning */}
            {isIncognitoMode && (
              <div className="p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="flex items-start gap-2">
                  <div className="text-red-600 mt-0.5">🔒</div>
                  <div className="text-sm">
                    <p className="mb-1 font-medium text-red-800">
                      Incognito Mode Detected
                    </p>
                    <p className="text-red-700">
                      Location access is{" "}
                      <strong>
                        blocked in incognito/private browsing mode
                      </strong>
                      . To use GPS features, please switch to regular browsing
                      mode and reload the page.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {!isIncognitoMode && (
              <div className="p-3 border rounded-lg bg-amber-50 border-amber-200">
                <div className="flex items-start gap-2">
                  <div className="text-amber-600 mt-0.5">ℹ️</div>
                  <div className="text-sm">
                    <p className="mb-1 font-medium text-amber-800">
                      Location Access Note
                    </p>
                    <p className="text-amber-700">
                      Location features may not work in{" "}
                      <strong>incognito/private browsing mode</strong> due to
                      browser security policies. For full GPS functionality,
                      please use regular browsing mode.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isMovementTrackingEnabled && (
              <>
                <Separator />

                {/* Current Status */}
                <div className="p-4 border border-blue-200 rounded-lg bg-gradient-to-r from-blue-50 to-green-50">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-blue-900">
                      Current Status
                    </h4>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          isUserOnMove ? "bg-green-500" : "bg-red-500"
                        }`}
                      />
                      <span className="text-xs text-blue-700">
                        {isUserOnMove ? "Moving" : "Stationary"}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Speed:</span>
                      <span className="font-medium text-green-700">
                        {currentSpeed.toFixed(1)} km/h
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Threshold:</span>
                      <span className="font-medium text-blue-600">
                        {speedThreshold} km/h
                      </span>
                    </div>
                    {gpsAccuracy && (
                      <div className="flex justify-between">
                        <span className="text-blue-700">GPS Accuracy:</span>
                        <span className="font-medium text-blue-600">
                          {gpsAccuracy.toFixed(0)}m
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-blue-700">Alerts Active:</span>
                      <span
                        className={`font-medium ${
                          isUserOnMove ? "text-green-700" : "text-red-700"
                        }`}
                      >
                        {isUserOnMove ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>

                  {locationError && (
                    <div className="p-2 mt-2 text-xs text-red-700 bg-red-100 rounded">
                      Error: {locationError}
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        )}
      </Card>

      {/* Focus Duration Control */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("focusDuration")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Focus Duration</CardTitle>
                <CardDescription>
                  Control how long focus highlights stay visible (1s, 2s, 3s, or
                  always on)
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
              </Badge>
              {collapsedSections.focusDuration ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.focusDuration && (
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">
                    Duration:{" "}
                    {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    {focusDuration === 4
                      ? "Focus stays active until object leaves"
                      : `Focus highlights show for ${focusDuration} second${
                          focusDuration > 1 ? "s" : ""
                        } then fade`}
                  </p>
                </div>
                <Badge variant="outline" className="ml-4">
                  {focusDuration === 4
                    ? "Always On"
                    : focusDuration === 1
                    ? "Quick Focus"
                    : focusDuration === 2
                    ? "Medium Focus"
                    : "Long Focus"}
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
        )}
      </Card>

      {/* Alert Timeout Settings */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("alertTimeout")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Alert Timeout Settings</CardTitle>
                <CardDescription>
                  Configure how long to wait before alerts can repeat for the
                  same object
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {alertTimeout}s
              </Badge>
              {collapsedSections.alertTimeout ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.alertTimeout && (
          <CardContent className="space-y-4">
            {/* Unified Alert Timeout */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium">
                    Alert Timeout: {alertTimeout}s
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    applies to both voice and focus alerts
                  </p>
                </div>
                <Badge variant="outline" className="ml-4">
                  {alertTimeout <= 7
                    ? "Frequent"
                    : alertTimeout <= 12
                    ? "Balanced"
                    : "Patient"}
                </Badge>
              </div>
              <div className="px-3">
                <Slider
                  value={[alertTimeout]}
                  onValueChange={(value) => setAlertTimeout(value[0])}
                  max={20}
                  min={5}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  <span>5s</span>
                  <span>10s</span>
                  <span>15s</span>
                  <span>20s</span>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Global Region of Interest Control */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("regionOfInterest")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Region of Interest</CardTitle>
                <CardDescription>
                  Enable region-based detection for specific areas in the camera
                  view
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {getRoiEnabledCount()}/{detectionClasses.length} Enabled
              </Badge>
              {collapsedSections.regionOfInterest ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.regionOfInterest && (
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Show ROI on Camera
                </Label>
                <p className="mr-4 text-sm text-muted-foreground">
                  Display ROI polygons overlay on camera view.
                  <br />
                  Note: ROI areas are only visible when at least{" "}
                  <span className="text-red-500">
                    one detection class has ROI enabled
                  </span>{" "}
                  for that area.
                </p>
              </div>
              <Switch
                checked={roiVisibility}
                onCheckedChange={setRoiVisibility}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Global ROI Control
                </Label>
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
        )}
      </Card>

      {/* Detection Classes Grid */}
      <Card>
        <CardHeader
          className="p-4 cursor-pointer sm:p-6"
          onClick={() => toggleSection("detectionClasses")}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-8 h-8 sm:w-7 sm:h-7" />
              <div>
                <CardTitle>Detection Classes Configuration</CardTitle>
                <CardDescription>
                  Configure individual alert settings for each detection class
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {getConfiguredClassesCount()}/{detectionClasses.length}{" "}
                Configured
              </Badge>
              {collapsedSections.detectionClasses ? (
                <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              ) : (
                <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
              )}
            </div>
          </div>
        </CardHeader>
        {!collapsedSections.detectionClasses && (
          <CardContent className="pt-6">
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
                          <Badge
                            className={detectionClass.color}
                            variant="secondary"
                          >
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
                    <div className="flex items-center justify-between p-4 rounded-lg sm:p-3 bg-gray-50">
                      <div className="flex items-center gap-3 sm:gap-2">
                        <Globe className="text-gray-600 w-7 h-7 sm:w-6 sm:h-6" />
                        <Label className="text-sm font-medium">
                          Region of Interest{getRoiAreaForClass(detectionClass)}
                        </Label>
                      </div>
                      <Switch
                        checked={regionOfInterest[detectionClass.id] || false}
                        onCheckedChange={() =>
                          handleRegionToggle(detectionClass.id)
                        }
                      />
                    </div>

                    <Separator />

                    {/* Alert Types */}
                    <div className="space-y-4 sm:space-y-3">
                      <Label className="text-sm font-medium text-gray-700">
                        Alert Types
                      </Label>
                      {alertTypes.map((alertType) => {
                        const IconComponent =
                          alertType.icon === "Square"
                            ? Square
                            : alertType.icon === "Volume2"
                            ? Volume2
                            : alertType.icon === "Target"
                            ? Target
                            : Square;
                        const isActive = isAlertEnabled(
                          detectionClass,
                          alertType
                        );

                        return (
                          <div
                            key={alertType.id}
                            className="flex items-center justify-between p-2 rounded-lg sm:p-0 hover:bg-gray-50 sm:hover:bg-transparent touch-manipulation"
                          >
                            <div className="flex items-center gap-4 sm:gap-3">
                              <IconComponent
                                className={`w-7 h-7 sm:w-6 sm:h-6 ${
                                  isActive ? "text-blue-600" : "text-gray-400"
                                }`}
                              />
                              <div>
                                <Label className="text-sm font-medium cursor-pointer">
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
                                handleAlertToggle(
                                  detectionClass.id,
                                  alertType.id
                                )
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    {/* Voice Mode Selector */}
                    {isUserEnabledForVoiceDropDown(detectionClass.englishName) && (
                      <div className="pt-2">
                        <Label className="block mb-1 text-sm font-medium text-gray-700">
                          Voice Mode
                        </Label>
                        <VoiceModeSelector classId={detectionClass.id} />
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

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
