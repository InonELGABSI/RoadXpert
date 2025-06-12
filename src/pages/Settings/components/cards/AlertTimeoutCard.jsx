import { Activity, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function AlertTimeoutCard({ 
  isCollapsed, 
  onToggle,
  alertTimeout,
  setAlertTimeout 
}) {
  return (
    <Card>
      <CardHeader 
        className="cursor-pointer p-4 sm:p-6" 
        onClick={onToggle}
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
            {isCollapsed ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {!isCollapsed && (
        <CardContent className="space-y-4">
          {/* Unified Alert Timeout */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Alert Timeout: {alertTimeout}s
                </Label>
                <p className="text-sm text-muted-foreground">
                  applies to both voice and focus alerts
                </p>
              </div>
              <Badge variant="outline" className="ml-4">
                {alertTimeout <= 7 ? "Frequent" : 
                 alertTimeout <= 12 ? "Balanced" : "Patient"}
              </Badge>
            </div>
            <div className="px-3">
              <Slider
                value={[alertTimeout]}
                onValueChange={(value) => setAlertTimeout(value[0])}
                max={20}
                min={5}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>5s</span>
                <span>10s</span>
                <span>15s</span>
                <span>20s</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
} 