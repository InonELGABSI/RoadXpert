import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Car, ChevronDown, ChevronUp } from "lucide-react";
import { useLocation } from "@/contexts/LocationContext";

export default function MovementTrackingSection({
  collapsedSections,
  toggleSection,
}) {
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

  return (
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("movement")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40 backdrop-blur-sm">
              {isMovementTrackingEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.movement ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Car className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Movement Tracking</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                GPS-based movement detection for voice and focus alerts while
                driving
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.movement && (
        <CardContent className="space-y-4">
          {/* Single Movement-Based Alerts Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-950">
                Movement-Based Alerts
              </Label>
              <p className="text-sm text-gray-900">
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
            <div className="p-3 border border-red-200/50 rounded-xl bg-gradient-to-br from-red-50/80 to-pink-50/80 shadow-sm">
              <div className="flex items-start gap-2">
                <div className="text-red-600 mt-0.5 drop-shadow-sm">🔒</div>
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
            <div className="p-3 border border-amber-200/50 rounded-xl bg-gradient-to-br from-amber-50/80 to-yellow-50/80 backdrop-blur-sm shadow-sm">
              <div className="flex items-start gap-2">
                <div className="text-amber-600 mt-0.5 drop-shadow-sm">ℹ️</div>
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
              <Separator className="bg-white/30" />

              {/* Current Status */}
              <div className="p-4 border border-blue-200/50 rounded-xl bg-gradient-to-r from-blue-50/80 to-emerald-50/80 backdrop-blur-sm shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium text-blue-900">
                    Current Status
                  </h4>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full shadow-sm ${
                        isUserOnMove ? "bg-emerald-500" : "bg-red-500"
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
                    <span className="font-medium text-emerald-700">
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
                        isUserOnMove ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {isUserOnMove ? "Yes" : "No"}
                    </span>
                  </div>
                </div>

                {locationError && (
                  <div className="p-2 mt-2 text-xs text-red-700 bg-red-100/80 rounded-lg backdrop-blur-sm">
                    Error: {locationError}
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      )}
    </>
  );
} 