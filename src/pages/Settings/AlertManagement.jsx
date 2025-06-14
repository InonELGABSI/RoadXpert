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
import ModelPerformanceCard from "./components/cards/ModelPerformanceCard";
import SensitivityCard from "./components/cards/SensitivityCard";
import MovementTrackingCard from "./components/cards/MovementTrackingCard";
import FocusDurationCard from "./components/cards/FocusDurationCard";
import AlertTimeoutCard from "./components/cards/AlertTimeoutCard";
import RegionOfInterestCard from "./components/cards/RegionOfInterestCard";
import DetectionClassesCard from "./components/cards/DetectionClassesCard";
import ConfigurationSummaryCard from "./components/cards/ConfigurationSummaryCard";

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
      <ModelPerformanceCard
        collapsed={collapsedSections.modelPerformance}
        toggleSection={toggleSection}
        modelPerformance={modelPerformance}
        performanceLevels={performanceLevels}
        handlePerformanceChange={handlePerformanceChange}
        runtime={runtime}
        getRuntimeLabel={getRuntimeLabel}
        isChangingBackend={isChangingBackend}
        memoryInfo={memoryInfo}
        getBackendLabel={getBackendLabel}
        performanceData={performanceData}
        isInitialized={isInitialized}
      />

      {/* Sensitivity Control */}
      <SensitivityCard
        collapsed={collapsedSections.sensitivity}
        toggleSection={toggleSection}
        sensitivity={sensitivity}
        setSensitivity={setSensitivity}
        showMobileTooltip={showMobileTooltip}
        setShowMobileTooltip={setShowMobileTooltip}
      />

      {/* Movement Tracking */}
      <MovementTrackingCard
        collapsed={collapsedSections.movement}
        toggleSection={toggleSection}
        isMovementTrackingEnabled={isMovementTrackingEnabled}
        toggleMovementTracking={toggleMovementTracking}
        isIncognitoMode={isIncognitoMode}
        speedThreshold={speedThreshold}
        isUserOnMove={isUserOnMove}
        currentSpeed={currentSpeed}
        gpsAccuracy={gpsAccuracy}
        locationError={locationError}
      />

      {/* Focus Duration Control */}
      <FocusDurationCard
        collapsed={collapsedSections.focusDuration}
        toggleSection={toggleSection}
        focusDuration={focusDuration}
        setFocusDuration={setFocusDuration}
      />

      {/* Alert Timeout Settings */}
      <AlertTimeoutCard
        collapsed={collapsedSections.alertTimeout}
        toggleSection={toggleSection}
        alertTimeout={alertTimeout}
        setAlertTimeout={setAlertTimeout}
      />

      {/* Global Region of Interest Control */}
      <RegionOfInterestCard
        collapsed={collapsedSections.regionOfInterest}
        toggleSection={toggleSection}
        getRoiEnabledCount={getRoiEnabledCount}
        detectionClasses={detectionClasses}
        roiVisibility={roiVisibility}
        setRoiVisibility={setRoiVisibility}
        regionOfInterest={regionOfInterest}
        toggleAllRegions={toggleAllRegions}
      />

      {/* Detection Classes Grid */}
      <DetectionClassesCard
        collapsed={collapsedSections.detectionClasses}
        toggleSection={toggleSection}
        detectionClasses={detectionClasses}
        getConfiguredClassesCount={getConfiguredClassesCount}
        getActiveAlertsCount={getActiveAlertsCount}
        alertTypes={alertTypes}
        isAlertEnabled={isAlertEnabled}
        handleRegionToggle={handleRegionToggle}
        regionOfInterest={regionOfInterest}
        handleAlertToggle={handleAlertToggle}
        isUserEnabledForVoiceDropDown={isUserEnabledForVoiceDropDown}
        getRoiAreaForClass={getRoiAreaForClass}
      />

      {/* Summary Card */}
      <ConfigurationSummaryCard
        getRoiEnabledCount={getRoiEnabledCount}
        detectionClasses={detectionClasses}
        getTotalActiveAlertsCount={getTotalActiveAlertsCount}
        getConfiguredClassesCount={getConfiguredClassesCount}
      />
    </>
  );
}
