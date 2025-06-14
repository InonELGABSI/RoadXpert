import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Car, Separator } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function MovementTrackingCard({
  collapsed,
  toggleSection,
  isMovementTrackingEnabled,
  toggleMovementTracking,
  isIncognitoMode,
  speedThreshold,
  isUserOnMove,
  currentSpeed,
  gpsAccuracy,
  locationError,
}) {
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
                GPS-based movement detection for voice and focus alerts while driving
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {isMovementTrackingEnabled ? "Enabled" : "Disabled"}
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
        <CardContent>
          {/* ... copy the rest of the movement tracking section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 