import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Settings, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function SensitivitySection({
  sensitivity,
  setSensitivity,
  collapsedSections,
  toggleSection,
}) {
  // Mobile tooltip state for sensitivity slider
  const [showMobileTooltip, setShowMobileTooltip] = useState(false);

  return (
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("sensitivity")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40 backdrop-blur-sm">
              {Math.round(sensitivity * 100)}%
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.sensitivity ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Settings className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Detection Sensitivity</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                Adjust the confidence threshold for object detection (20% -
                90%)
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.sensitivity && (
        <CardContent className="">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium text-gray-950">
                  Sensitivity: {Math.round(sensitivity * 100)}%
                </Label>
                <p className="text-sm text-gray-900">
                  Higher values = fewer but more confident detections
                </p>
              </div>
              <Badge variant="outline" className="ml-4 bg-white/30 border-white/40">
                {sensitivity < 0.4
                  ? "High Sensitivity"
                  : sensitivity < 0.7
                  ? "Medium Sensitivity"
                  : "Low Sensitivity"}
              </Badge>
            </div>
            <div className="px-3">
              <TooltipProvider>
                <div className="relative">
                  <Slider
                    value={[sensitivity]}
                    onValueChange={(value) => setSensitivity(value[0])}
                    max={0.9}
                    min={0.2}
                    step={0.05}
                    className="w-full"
                  />
                  {/* Recommended threshold indicator */}
                  <button
                    className="absolute z-10 flex items-center justify-center w-6 h-6 transition-colors -translate-y-1/2 bg-gradient-to-br from-yellow-400 to-amber-400 border-2 border-yellow-600/50 rounded-full shadow-lg cursor-pointer top-1/2 hover:from-yellow-500 hover:to-amber-500 focus:outline-none focus:ring-2 focus:ring-yellow-500 touch-manipulation backdrop-blur-sm"
                    style={{
                      left: `calc(${
                        ((0.3 - 0.2) / (0.9 - 0.2)) * 100
                      }% - 12px)`, // 12px is half of 24px width to center the dot
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();

                      // If slider is not at 30%, move it there
                      if (Math.abs(sensitivity - 0.3) > 0.025) {
                        // Allow small tolerance
                        setSensitivity(0.3);
                      } else {
                        // If already at 30%, show mobile-friendly tooltip
                        setShowMobileTooltip(true);
                        setTimeout(() => setShowMobileTooltip(false), 3000); // Auto-hide after 3 seconds
                      }
                    }}
                    onTouchStart={(e) => {
                      // Prevent scrolling when touching the button
                      e.stopPropagation();
                    }}
                    type="button"
                    aria-label="Recommended 30% threshold - tap to set or view info"
                  >
                    <div className="w-2 h-2 bg-yellow-800 rounded-full drop-shadow-sm" />
                  </button>
                </div>
              </TooltipProvider>

              {/* Mobile tooltip for recommendation */}
              {showMobileTooltip && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
                    onClick={() => setShowMobileTooltip(false)}
                  />

                  {/* Tooltip */}
                  <div className="fixed z-50 max-w-sm p-4 mx-auto text-white -translate-y-1/2 bg-gradient-to-br from-yellow-500/90 to-amber-500/90 rounded-2xl shadow-xl inset-x-4 top-1/2 animate-in fade-in-0 slide-in-from-top-4 backdrop-blur-md border border-yellow-400/30">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold drop-shadow-sm">
                          💡 Recommended: 30%
                        </div>
                        <div className="mt-1 text-sm opacity-90">
                          Optimal balance for detection accuracy
                        </div>
                      </div>
                      <button
                        onClick={() => setShowMobileTooltip(false)}
                        className="flex-shrink-0 p-1 ml-2 transition-colors rounded-full hover:bg-yellow-600/50 backdrop-blur-sm"
                        aria-label="Close tooltip"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div className="flex justify-between mt-2 text-xs text-gray-500">
                <span>20%</span>
                <span>90%</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </>
  );
} 