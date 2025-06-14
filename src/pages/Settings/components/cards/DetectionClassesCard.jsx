import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Bell, Globe, Square, Volume2, Target, Separator } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { VoiceModeSelector } from "@/components/ui/VoiceModeSelector";

export default function DetectionClassesCard({
  collapsed,
  toggleSection,
  detectionClasses,
  getConfiguredClassesCount,
  getActiveAlertsCount,
  alertTypes,
  isAlertEnabled,
  handleRegionToggle,
  regionOfInterest,
  handleAlertToggle,
  isUserEnabledForVoiceDropDown,
  getRoiAreaForClass,
}) {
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
              {getConfiguredClassesCount()}/{detectionClasses.length} Configured
            </Badge>
            {collapsed ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {!collapsed && (
        <CardContent className="pt-6">
          {/* ... copy the rest of the detection classes section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 