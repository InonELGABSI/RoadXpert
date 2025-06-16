import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Globe, ChevronDown, ChevronUp } from "lucide-react";
import { detectionClasses } from "@/context/AlertsContext.jsx";

export default function RegionOfInterestSection({
  regionOfInterest,
  roiVisibility,
  setRoiVisibility,
  toggleAllRegions,
  getRoiEnabledCount,
  collapsedSections,
  toggleSection,
}) {
  return (
    <>
      <CardHeader
        className="p-4 cursor-pointer sm:p-6 hover:bg-white/10 transition-all duration-200 rounded-t-2xl"
        onClick={() => toggleSection("regionOfInterest")}
      >
        <div className="relative">
          <div className="absolute top-0 right-0">
            <Badge variant="outline" className="text-xs bg-white/30 border-white/40 backdrop-blur-sm">
              {getRoiEnabledCount()}/{detectionClasses.length} Enabled
            </Badge>
          </div>
          <div className="absolute bottom-0 right-0">
            {collapsedSections.regionOfInterest ? (
              <ChevronDown className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            ) : (
              <ChevronUp className="w-8 h-8 sm:w-7 sm:h-7 text-muted-foreground" />
            )}
          </div>
          <div className="flex gap-4 pr-20 pb-10">
            <Globe className="w-16 h-16 sm:w-14 sm:h-14 drop-shadow-lg text-gray-900" />
            <div>
              <CardTitle className="text-gray-950 text-xl">Region of Interest</CardTitle>
              <CardDescription className="text-gray-900 mt-1">
                Enable region-based detection for specific areas in the camera
                view
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      {!collapsedSections.regionOfInterest && (
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-950">
                Show ROI on Camera
              </Label>
              <p className="mr-4 text-sm text-gray-900">
                Display ROI polygons overlay on camera view.
                <br />
                Note: ROI areas are only visible when at least{" "}
                <span className="text-red-600">
                  one detection class has ROI enabled
                </span>{" "}
                for that area.
              </p>
            </div>
            <Switch
              checked={roiVisibility}
              onCheckedChange={setRoiVisibility}
            />
          </div>

          <Separator className="bg-white/30" />

          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-950">
                Global ROI Control
              </Label>
              <p className="text-sm text-gray-900">
                Toggle region of interest for all detection classes
              </p>
            </div>
            <Switch
              checked={detectionClasses.every(
                (cls) => regionOfInterest[cls.id]
              )}
              onCheckedChange={toggleAllRegions}
            />
          </div>
        </CardContent>
      )}
    </>
  );
} 