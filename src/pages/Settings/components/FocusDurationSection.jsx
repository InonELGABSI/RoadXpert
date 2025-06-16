import {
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
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("focusDuration")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40">
              {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.focusDuration ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Target className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Focus Duration</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                Control how long focus highlights stay visible (1s, 2s, 3s, or
                always on)
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.focusDuration && (
        <CardContent className="">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-950">
                  Duration:{" "}
                  {focusDuration === 4 ? "Always On" : `${focusDuration}s`}
                </Label>
                <p className="text-sm text-gray-900">
                  {focusDuration === 4
                    ? "Focus stays active until object leaves"
                    : `Focus highlights show for ${focusDuration} second${
                        focusDuration > 1 ? "s" : ""
                      } then fade`}
                </p>
              </div>
              <Badge variant="outline" className="ml-4 bg-white/30 border-white/40">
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
              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>1s</span>
                <span>2s</span>
                <span>3s</span>
                <span>Always</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </>
  );
} 