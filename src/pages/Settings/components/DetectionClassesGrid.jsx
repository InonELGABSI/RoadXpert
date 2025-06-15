import { detectionClasses, alertTypes } from "@/context/AlertsContext.jsx";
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
import {
  Bell,
  Volume2,
  Square,
  Target,
  Globe,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";

export default function DetectionClassesGrid({
  regionOfInterest,
  alerts,
  handleRegionToggle,
  handleAlertToggle,
  getActiveAlertsCount,
  getConfiguredClassesCount,
  isUserEnabledForVoiceDropDown,
  collapsedSections,
  toggleSection,
}) {
  // State to track which detection class cards are collapsed
  const [collapsedCards, setCollapsedCards] = useState({});

  // Helper function to toggle card collapse
  const toggleCard = (classId) => {
    setCollapsedCards((prev) => ({
      ...prev,
      [classId]: !prev[classId],
    }));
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

  // Helper function to get status icons for a detection class
  const getStatusIcons = (detectionClass) => {
    const icons = [];
    
    // ROI status
    if (regionOfInterest[detectionClass.id]) {
      icons.push({
        icon: Globe,
        color: "text-blue-600",
        label: "ROI"
      });
    }

    // Check each alert type
    alertTypes.forEach((alertType) => {
      if (isAlertEnabled(detectionClass, alertType)) {
        const IconComponent = 
          alertType.icon === "Square" ? Square :
          alertType.icon === "Volume2" ? Volume2 :
          alertType.icon === "Target" ? Target : Square;
        
        icons.push({
          icon: IconComponent,
          color: "text-green-600",
          label: alertType.name
        });
      }
    });

    return icons;
  };

  return (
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
            {detectionClasses.map((detectionClass) => {
              const isCardCollapsed = collapsedCards[detectionClass.id];
              const statusIcons = getStatusIcons(detectionClass);
              
              return (
                <Card key={detectionClass.id} className="relative">
                  {/* Collapsible Card Header */}
                  <CardHeader 
                    className="pb-2 cursor-pointer"
                    onClick={() => toggleCard(detectionClass.id)}
                  >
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
                      <div className="flex items-center gap-2">
                        {getActiveAlertsCount(detectionClass.id) > 0 && (
                          <Badge variant="default" className="bg-green-500">
                            {getActiveAlertsCount(detectionClass.id)} Active
                          </Badge>
                        )}
                        {isCardCollapsed ? (
                          <ChevronDown className="w-5 h-5 text-muted-foreground" />
                        ) : (
                          <ChevronUp className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                    
                    {/* Status Icons Row (shown when collapsed) */}
                    {isCardCollapsed && (
                      <div className="flex items-center gap-2 mt-2">
                        {statusIcons.length > 0 ? (
                          statusIcons.map((statusIcon, index) => {
                            const IconComponent = statusIcon.icon;
                            return (
                              <div 
                                key={index}
                                className="flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-gray-100"
                                title={statusIcon.label}
                              >
                                <IconComponent className={`w-3 h-3 ${statusIcon.color}`} />
                                <span className="text-gray-600">{statusIcon.label}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-xs text-gray-500">No alerts configured</div>
                        )}
                      </div>
                    )}
                  </CardHeader>

                  {/* Collapsible Card Content */}
                  {!isCardCollapsed && (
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