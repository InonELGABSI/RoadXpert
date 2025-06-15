import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Target, ChevronDown, ChevronUp } from "lucide-react";

export default function FocusDurationSection({
  focusDuration,
  setFocusDuration,
  collapsedSections,
  toggleSection,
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
                Control how long focus highlights stay visible (1s, 2s, 3s, or
                always on)
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
            </Badge>
            {collapsedSections.focusDuration ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.focusDuration && (
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Duration:{" "}
                  {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {focusDuration === 4
                    ? "Focus stays active until object leaves"
                    : `Focus highlights show for ${focusDuration} second${
                        focusDuration > 1 ? "s" : ""
                      } then fade`}
                </p>
              </div>
              <Badge variant="outline" className="ml-4">
                {focusDuration === 4
                  ? "Always On"
                  : focusDuration === 1
                  ? "Quick Focus"
                  : focusDuration === 2
                  ? "Medium Focus"
                  : "Long Focus"}
              </Badge>
            </div>
            <div className="px-3">
              <Slider
                value={[focusDuration]}
                onValueChange={(value) => setFocusDuration(value[0])}
                max={4}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>1s</span>
                <span>2s</span>
                <span>3s</span>
                <span>Always</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
} 