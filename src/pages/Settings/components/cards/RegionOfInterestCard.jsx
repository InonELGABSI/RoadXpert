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
import { ChevronDown, ChevronUp, Globe } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function RegionOfInterestCard({
  collapsed,
  toggleSection,
  getRoiEnabledCount,
  detectionClasses,
  roiVisibility,
  setRoiVisibility,
  regionOfInterest,
  toggleAllRegions,
}) {
  return (
    <Card>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6"
        onClick={() => toggleSection("regionOfInterest")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Region of Interest</CardTitle>
              <CardDescription>
                Enable region-based detection for specific areas in the camera view
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {getRoiEnabledCount()}/{detectionClasses.length} Enabled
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
          {/* ... copy the rest of the region of interest section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 