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
import { ChevronDown, ChevronUp, Target } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export default function FocusDurationCard({
  collapsed,
  toggleSection,
  focusDuration,
  setFocusDuration,
}) {
  return (
    <Card>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6"
        onClick={() => toggleSection("focusDuration")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Focus Duration</CardTitle>
              <CardDescription>
                Control how long focus highlights stay visible (1s, 2s, 3s, or always on)
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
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
          {/* ... copy the rest of the focus duration section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 