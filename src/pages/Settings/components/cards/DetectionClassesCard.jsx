import { useState } from 'react';
import { Bell, Square, Volume2, Target, ChevronDown, ChevronUp, Globe } from 'lucide-react';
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

  // Local state for expanded/collapsed per class
  const [expanded, setExpanded] = useState({});
  const toggleClassExpand = (id) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Helper to get icon component by alertType.icon string
  const getIconComponent = (icon) => {
    if (icon === "Square") return Square;
    if (icon === "Volume2") return Volume2;
    if (icon === "Target") return Target;
    return Square;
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
            {detectionClasses.map((detectionClass) => {
              const isOpen = !!expanded[detectionClass.id];
              return (
                <Card key={detectionClass.id} className="relative">
                  {/* Card header clickable except switches */}
                  <CardHeader
                    className={`pb-4 cursor-pointer ${isOpen ? 'bg-gray-50' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-expanded={isOpen}
                    aria-label={`Expand settings for ${detectionClass.name}`}
                    onClick={e => {
                      // Prevent toggling if clicking a switch
                      if (e.target.closest('button, [role="switch"], input[type="checkbox"]')) return;
                      toggleClassExpand(detectionClass.id);
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        toggleClassExpand(detectionClass.id);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between">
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
                      <div className="flex items-center gap-2">
                        {getActiveAlertsCount(detectionClass.id) > 0 && (
                          <Badge variant="default" className="bg-green-500">
                            {getActiveAlertsCount(detectionClass.id)} Active
                          </Badge>
                        )}
                        {isOpen ? (
                          <ChevronUp className="w-7 h-7 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-7 h-7 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                    {/* When collapsed, show alert icons row */}
                    {!isOpen && (
                      <div className="flex gap-2 mt-1 ml-10 items-start">
                        {alertTypes.map((alertType) => {
                          const IconComponent = getIconComponent(alertType.icon);
                          const enabled = isAlertEnabled(detectionClass, alertType);
                          return (
                            <IconComponent
                              key={alertType.id}
                              className={`w-6 h-6 ${enabled ? 'text-blue-600' : 'text-gray-300'}`}
                              aria-label={alertType.name}
                            />
                          );
                        })}
                      </div>
                    )}
                  </CardHeader>
                  {/* Expandable content */}
                  {isOpen && (
                    <CardContent className="space-y-4 pt-6 pb-4">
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
                          const IconComponent = getIconComponent(alertType.icon);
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
                                  aria-label={alertType.name}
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
                  )}
                </Card>
              );
            })}
          </div>
        </CardContent>
      )}
    </Card>
  );
} 