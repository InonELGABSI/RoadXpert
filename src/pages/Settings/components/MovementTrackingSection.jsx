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
  );
} 