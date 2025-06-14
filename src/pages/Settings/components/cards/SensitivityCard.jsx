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
import { ChevronDown, ChevronUp, Settings } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export default function SensitivityCard({
  collapsed,
  toggleSection,
  sensitivity,
  setSensitivity,
  showMobileTooltip,
  setShowMobileTooltip,
}) {
  return (
    <Card>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6"
        onClick={() => toggleSection("sensitivity")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Detection Sensitivity</CardTitle>
              <CardDescription>
                Adjust the confidence threshold for object detection (20% - 90%)
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {Math.round(sensitivity * 100)}%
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
          {/* ... copy the rest of the sensitivity section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 