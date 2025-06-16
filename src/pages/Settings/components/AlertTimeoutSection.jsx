import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Activity, ChevronDown, ChevronUp } from "lucide-react";

export default function AlertTimeoutSection({
  alertTimeout,
  setAlertTimeout,
  collapsedSections,
  toggleSection,
}) {
  return (
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("alertTimeout")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40">
              {alertTimeout}s
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.alertTimeout ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Activity className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Alert Timeout Settings</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                Configure how long to wait before alerts can repeat for the
                same object
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.alertTimeout && (
        <CardContent className="space-y-4">
          {/* Unified Alert Timeout */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-950">
                  Alert Timeout: {alertTimeout}s
                </Label>
                <p className="text-sm text-gray-900">
                  applies to both voice and focus alerts
                </p>
              </div>
              <Badge variant="outline" className="ml-4 bg-white/30 border-white/40">
                {alertTimeout <= 7
                  ? "Frequent"
                  : alertTimeout <= 12
                  ? "Balanced"
                  : "Patient"}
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
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>5s</span>
                <span>10s</span>
                <span>15s</span>
                <span>20s</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </>
  );
} 