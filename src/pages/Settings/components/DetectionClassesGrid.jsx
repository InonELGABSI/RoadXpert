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
          color: "text-emerald-600",
          label: alertType.name
        });
      }
    });

    return icons;
  };

  return (
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("detectionClasses")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40">
              {getConfiguredClassesCount()}/{detectionClasses.length}{" "}
              Configured
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.detectionClasses ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Bell className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Detection Classes Configuration</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                Configure individual alert settings for each detection class
              </CardDescription>
            </div>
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
                <Card key={detectionClass.id} className="relative bg-white/30 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl">
                  {/* Collapsible Card Header */}
                  <CardHeader 
                    className="pb-2 cursor-pointer hover:bg-white/10 transition-all duration-200 rounded-t-xl"
                    onClick={() => toggleCard(detectionClass.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl drop-shadow-sm">{detectionClass.icon}</div>
                        <div>
                          <CardTitle className="text-lg text-gray-950">
                            {detectionClass.name}
                          </CardTitle>
                          <Badge
                            className={`${detectionClass.color}`}
                            variant="secondary"
                          >
                            Class {detectionClass.id}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getActiveAlertsCount(detectionClass.id) > 0 && (
                          <Badge variant="default" className="bg-emerald-500/80 border border-emerald-400/50">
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
                                className="flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-white/40 border border-white/30 shadow-sm"
                                title={statusIcon.label}
                              >
                                <IconComponent className={`w-3 h-3 ${statusIcon.color} drop-shadow-sm`} />
                                <span className="text-gray-700 font-medium">{statusIcon.label}</span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="text-xs text-gray-500 bg-white/30 px-2 py-1 rounded-full">No alerts configured</div>
                        )}
                      </div>
                    )}
                  </CardHeader>

                  {/* Collapsible Card Content */}
                  {!isCardCollapsed && (
                    <CardContent className="space-y-4">
                      {/* Region of Interest Toggle */}
                      <div className="flex items-center justify-between p-4 rounded-xl sm:p-3 bg-white/40 border border-white/30 shadow-sm">
                        <div className="flex items-center gap-3 sm:gap-2">
                          <Globe className="text-gray-600 w-7 h-7 sm:w-6 sm:h-6 drop-shadow-sm" />
                          <Label className="text-sm font-medium text-gray-950">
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

                      <Separator className="bg-white/30" />

                      {/* Alert Types */}
                      <div className="space-y-4 sm:space-y-3">
                        <Label className="text-sm font-medium text-gray-950">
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
                              className="flex items-center justify-between p-2 rounded-xl sm:p-0 hover:bg-white/20 sm:hover:bg-transparent touch-manipulation transition-all duration-200"
                            >
                              <div className="flex items-center gap-4 sm:gap-3">
                                <IconComponent
                                  className={`w-7 h-7 sm:w-6 sm:h-6 drop-shadow-sm ${
                                    isActive ? "text-blue-600" : "text-gray-400"
                                  }`}
                                />
                                <div>
                                  <Label className="text-sm font-medium cursor-pointer text-gray-950">
                                    {alertType.name}
                                  </Label>
                                  <p className="text-xs text-gray-900">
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
                          <Label className="block mb-1 text-sm font-medium text-gray-950">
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
    </>
  );
} 