import { useState } from "react";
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
import { Bell, Volume2, Square, Target, Globe } from "lucide-react";

const detectionClasses = [
  { id: 1, name: "Person", icon: "👤", color: "bg-blue-100 text-blue-800" },
  { id: 2, name: "Car", icon: "🚗", color: "bg-green-100 text-green-800" },
  { id: 3, name: "Motorcycle", icon: "🏍️", color: "bg-yellow-100 text-yellow-800" },
  { id: 4, name: "Bicycle", icon: "🚲", color: "bg-cyan-100 text-cyan-800" },
  { id: 5, name: "Truck", icon: "🚚", color: "bg-purple-100 text-purple-800" },
  { id: 6, name: "Bus", icon: "🚌", color: "bg-pink-100 text-pink-800" },
  { id: 7, name: "Traffic Light Red", icon: "🔴", color: "bg-red-100 text-red-800" },
  { id: 8, name: "Traffic Light Green", icon: "🟢", color: "bg-green-100 text-green-800" },
  { id: 9, name: "Traffic Light NA", icon: "⚪", color: "bg-gray-100 text-gray-800" },
  { id: 10, name: "Pothole", icon: "🕳️", color: "bg-indigo-100 text-indigo-800" },
];

const alertTypes = [
  {
    id: "box",
    name: "Box Alert",
    icon: Square,
    description: "Visual bounding box overlay",
  },
  {
    id: "voice",
    name: "Voice Alert",
    icon: Volume2,
    description: "Audio notification",
  },
  {
    id: "focus",
    name: "Focus Alert",
    icon: Target,
    description: "Camera focus tracking",
  },
];

export default function AlertManagement() {
  const [regionOfInterest, setRegionOfInterest] = useState({});
  const [alerts, setAlerts] = useState({});

  const handleRegionToggle = (classId) => {
    setRegionOfInterest((prev) => ({
      ...prev,
      [classId]: !prev[classId],
    }));
  };

  const handleAlertToggle = (classId, alertType) => {
    setAlerts((prev) => ({
      ...prev,
      [`${classId}-${alertType}`]: !prev[`${classId}-${alertType}`],
    }));
  };

  const toggleAllRegions = () => {
    const allEnabled = detectionClasses.every(
      (cls) => regionOfInterest[cls.id]
    );
    const newState = {};
    detectionClasses.forEach((cls) => {
      newState[cls.id] = !allEnabled;
    });
    setRegionOfInterest(newState);
  };

  const getActiveAlertsCount = (classId) => {
    return alertTypes.filter((type) => alerts[`${classId}-${type.id}`]).length;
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
          {Object.values(alerts).filter(Boolean).length} Active Alerts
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
                  const IconComponent = alertType.icon;
                  const isActive =
                    alerts[`${detectionClass.id}-${alertType.id}`] || false;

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
                {Object.values(regionOfInterest).filter(Boolean).length}
              </div>
              <div className="text-sm text-blue-800">ROI Enabled</div>
            </div>
            <div className="p-4 text-center rounded-lg bg-green-50">
              <div className="text-2xl font-bold text-green-600">
                {Object.values(alerts).filter(Boolean).length}
              </div>
              <div className="text-sm text-green-800">Active Alerts</div>
            </div>
            <div className="p-4 text-center rounded-lg bg-purple-50">
              <div className="text-2xl font-bold text-purple-600">
                {
                  detectionClasses.filter(
                    (cls) => getActiveAlertsCount(cls.id) > 0
                  ).length
                }
              </div>
              <div className="text-sm text-purple-800">Classes Configured</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
