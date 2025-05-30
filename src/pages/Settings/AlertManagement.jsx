import { useAlerts } from "@/hooks/useAlerts.js";
import { detectionClasses, alertTypes } from "@/context/AlertsContext.jsx";
import RuntimeSelector from "@/components/ui/RuntimeSelector";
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
import { Bell, Volume2, Square, Target, Globe, Settings } from "lucide-react";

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
          <h1 className="text-3xl font-bold text-gray-900">Alert Management</h1>
          <p className="mt-1 text-gray-600">
            Configure detection alerts and regions of interest
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Bell className="w-4 h-4" />
          {getTotalActiveAlertsCount()} Active Alerts
        </Badge>
      </div>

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

      {/* Runtime Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Model Runtime
          </CardTitle>
          <CardDescription>
            Choose between GPU acceleration (WebGL) or CPU processing (WebAssembly)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RuntimeSelector compact={true} showDebugInfo={true} />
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
