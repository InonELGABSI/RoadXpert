import { useState } from 'react';
import { Settings, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  TooltipProvider,
} from "@/components/ui/tooltip";

export default function SensitivityCard({ 
  isCollapsed, 
  onToggle,
  sensitivity,
  setSensitivity 
}) {
  const [showMobileTooltip, setShowMobileTooltip] = useState(false);

  return (
    <Card>
      <CardHeader 
        className="cursor-pointer p-4 sm:p-6" 
        onClick={onToggle}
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
            {isCollapsed ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
        </div>
      </CardHeader>
      {!isCollapsed && (
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-sm font-medium">
                  Sensitivity: {Math.round(sensitivity * 100)}%
                </Label>
                <p className="text-sm text-muted-foreground">
                  Higher values = fewer but more confident detections
                </p>
              </div>
              <Badge variant="outline" className="ml-4">
                {sensitivity < 0.4 ? "High Sensitivity" : 
                 sensitivity < 0.7 ? "Medium Sensitivity" : "Low Sensitivity"}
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
                    className="absolute top-1/2 -translate-y-1/2 w-6 h-6 bg-yellow-400 border-2 border-yellow-600 rounded-full shadow-lg cursor-pointer hover:bg-yellow-500 transition-colors z-10 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-yellow-500 touch-manipulation"
                    style={{ 
                      left: `calc(${((0.3 - 0.2) / (0.9 - 0.2)) * 100}% - 12px)`,
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      
                      if (Math.abs(sensitivity - 0.3) > 0.025) {
                        setSensitivity(0.3);
                      } else {
                        setShowMobileTooltip(true);
                        setTimeout(() => setShowMobileTooltip(false), 3000);
                      }
                    }}
                    onTouchStart={(e) => {
                      e.stopPropagation();
                    }}
                    type="button"
                    aria-label="Recommended 30% threshold - tap to set or view info"
                  >
                    <div className="w-2 h-2 bg-yellow-800 rounded-full" />
                  </button>
                </div>
              </TooltipProvider>
              
              {/* Mobile tooltip for recommendation */}
              {showMobileTooltip && (
                <>
                  {/* Backdrop */}
                  <div 
                    className="fixed inset-0 bg-black bg-opacity-20 z-40"
                    onClick={() => setShowMobileTooltip(false)}
                  />
                  
                  {/* Tooltip */}
                  <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 p-4 bg-yellow-500 text-white rounded-lg shadow-xl z-50 animate-in fade-in-0 slide-in-from-top-4 max-w-sm mx-auto">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold">💡 Recommended: 30%</div>
                        <div className="text-sm mt-1">
                          Optimal balance for detection accuracy
                        </div>
                      </div>
                      <button
                        onClick={() => setShowMobileTooltip(false)}
                        className="ml-2 p-1 rounded-full hover:bg-yellow-600 transition-colors flex-shrink-0"
                        aria-label="Close tooltip"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </>
              )}
              
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>20%</span>
                <span>90%</span>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
} 