import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, Monitor, Loader2 } from "lucide-react";

export default function ModelPerformanceCard({
  collapsed,
  toggleSection,
  modelPerformance,
  performanceLevels,
  handlePerformanceChange,
  runtime,
  getRuntimeLabel,
  isChangingBackend,
  memoryInfo,
  getBackendLabel,
  performanceData,
  isInitialized,
}) {
  return (
    <Card>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6"
        onClick={() => toggleSection("modelPerformance")}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Monitor className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Model Performance</CardTitle>
              <CardDescription>
                Choose between different processing backends - {getRuntimeLabel(runtime)} active
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-2 text-xs">
              {(() => {
                const currentLevel = performanceLevels[modelPerformance];
                const IconComponent = currentLevel?.icon || Monitor;
                return (
                  <>
                    <IconComponent className={`w-4 h-4 ${currentLevel?.color || "text-gray-600"}`} />
                    {currentLevel?.label || "Loading..."}
                  </>
                );
              })()}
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
          {/* ... copy the rest of the model performance section here ... */}
        </CardContent>
      )}
    </Card>
  );
} 