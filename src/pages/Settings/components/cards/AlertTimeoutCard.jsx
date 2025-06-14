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
import { ChevronDown, ChevronUp, Activity } from "lucide-react";
import { Slider } from "@/components/ui/slider";

export default function AlertTimeoutCard({
  collapsed,
  toggleSection,
  alertTimeout,
  setAlertTimeout,
}) {
  return (
    <Card>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6"
        onClick={() => toggleSection("alertTimeout")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Alert Timeout Settings</CardTitle>
              <CardDescription>
                Configure how long to wait before alerts can repeat for the same object
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {alertTimeout}s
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
          {/* ... copy the rest of the alert timeout section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 