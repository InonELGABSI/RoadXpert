import { Bell, Square, Volume2, Target, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { classToRoiTypeMap } from "@/alerts/roiMap";

export default function DetectionClassesCard({ 
  isCollapsed, 
  onToggle,
  detectionClasses,
  alertTypes,
  alerts,
  handleAlertToggle,
  regionOfInterest,
  handleRegionToggle,
  getActiveAlertsCount,
  getConfiguredClassesCount
}) {
  // Helper function to check if an alert type is enabled for a class
  const isAlertEnabled = (detectionClass, alertType) => {
    const alertKey = `${detectionClass.id}-${alertType.id}`;
    return alerts[alertKey] === true;
  };

  // Helper function to get ROI area label for a detection class
  const getRoiAreaForClass = (detectionClass) => {
    const englishName = detectionClass.englishName;
    const hebrewName = detectionClass.hebrewName;
    
    const roiType = classToRoiTypeMap[englishName] || classToRoiTypeMap[hebrewName];
    
    if (roiType === 'topScreen') {
      return ' (top screen)';
    } else if (roiType === 'pathway') {
      return ' (path)';
    }
    
    return '';
  };

  return (
    <Card>
      <CardHeader 
        className="cursor-pointer p-4 sm:p-6" 
        onClick={onToggle}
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
              {getConfiguredClassesCount()}/{detectionClasses.length} Configured
            </Badge>
            {isCollapsed ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {!isCollapsed && (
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
                  <div className="flex items-center justify-between p-4 sm:p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3 sm:gap-2">
                      <Globe className="w-7 h-7 sm:w-6 sm:h-6 text-gray-600" />
                      <Label className="text-sm font-medium">
                        Region of Interest{getRoiAreaForClass(detectionClass)}
                      </Label>
                    </div>
                    <Switch
                      checked={regionOfInterest[detectionClass.id] || false}
                      onCheckedChange={() => handleRegionToggle(detectionClass.id)}
                    />
                  </div>

                  <Separator />

                  {/* Alert Types */}
                  <div className="space-y-4 sm:space-y-3">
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
                          className="flex items-center justify-between p-2 sm:p-0 rounded-lg hover:bg-gray-50 sm:hover:bg-transparent touch-manipulation"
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
        </CardContent>
      )}
    </Card>
  );
} 