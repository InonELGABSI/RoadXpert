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

// Import sub-components
import ModelPerformanceSection from "./components/ModelPerformanceSection";
import SensitivitySection from "./components/SensitivitySection";
import MovementTrackingSection from "./components/MovementTrackingSection";
import FocusDurationSection from "./components/FocusDurationSection";
import AlertTimeoutSection from "./components/AlertTimeoutSection";
import RegionOfInterestSection from "./components/RegionOfInterestSection";
import DetectionClassesGrid from "./components/DetectionClassesGrid";
import ConfigurationSummary from "./components/ConfigurationSummary";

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
            // Use tf.getBackend() for filtering since that's what was used when saving
            const currentBackend = tf.getBackend();
            const currentRuntimeHistory = history.filter(
              (entry) => entry.runtime === currentBackend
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



              setPerformanceData({
                fps: avgFps.toFixed(2),
                frame_runtime: avgFrameTime.toFixed(2),
                sampleCount: currentRuntimeHistory.length,
                runtime: runtime,
                isActive: true,
                isHistorical: true,
              });
            } else {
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
        // Check if RuntimeContext is out of sync with actual backend
        if (runtime !== actualBackend) {
          // Update RuntimeContext to match actual backend
          try {
            await switchRuntime(actualBackend);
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
            setModelPerformance(savedPerformanceLevel);
          } else {
            // Mismatch - the system fell back to a different runtime
            if (actualMatchingLevel) {
              // Update to match actual runtime
              setModelPerformance(actualMatchingLevel);
              localStorage.setItem(
                "modelPerformanceLevel",
                actualMatchingLevel
              );
            }
          }
        } else if (actualMatchingLevel) {
          // No saved preference, set based on actual runtime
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
    const targetRuntime = performanceLevels[newPerformance].runtime;

    setModelPerformance(newPerformance);

    // Save the performance level selection to localStorage
    localStorage.setItem("modelPerformanceLevel", newPerformance);

    if (targetRuntime !== runtime) {
      await switchRuntime(targetRuntime);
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
      <ModelPerformanceSection
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Sensitivity Control */}
      <SensitivitySection
        sensitivity={sensitivity}
        setSensitivity={setSensitivity}
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Movement Tracking */}
      <MovementTrackingSection
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Focus Duration Control */}
      <FocusDurationSection
        focusDuration={focusDuration}
        setFocusDuration={setFocusDuration}
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Alert Timeout Settings */}
      <AlertTimeoutSection
        alertTimeout={alertTimeout}
        setAlertTimeout={setAlertTimeout}
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Global Region of Interest Control */}
      <RegionOfInterestSection
        regionOfInterest={regionOfInterest}
        roiVisibility={roiVisibility}
        setRoiVisibility={setRoiVisibility}
        toggleAllRegions={toggleAllRegions}
        getRoiEnabledCount={getRoiEnabledCount}
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Detection Classes Grid */}
      <DetectionClassesGrid
        regionOfInterest={regionOfInterest}
        alerts={alerts}
        handleRegionToggle={handleRegionToggle}
        handleAlertToggle={handleAlertToggle}
        getActiveAlertsCount={getActiveAlertsCount}
        getConfiguredClassesCount={getConfiguredClassesCount}
        isUserEnabledForVoiceDropDown={isUserEnabledForVoiceDropDown}
        collapsedSections={collapsedSections}
        toggleSection={toggleSection}
      />

      {/* Summary Card */}
      <ConfigurationSummary
        getRoiEnabledCount={getRoiEnabledCount}
        getTotalActiveAlertsCount={getTotalActiveAlertsCount}
        getConfiguredClassesCount={getConfiguredClassesCount}
      />
    </>
  );
}
