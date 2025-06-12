import { Globe, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export default function RegionOfInterestCard({ 
  isCollapsed, 
  onToggle,
  roiVisibility,
  setRoiVisibility,
  detectionClasses,
  regionOfInterest,
  toggleAllRegions,
  getRoiEnabledCount
}) {
  return (
    <Card>
      <CardHeader 
        className="cursor-pointer p-4 sm:p-6" 
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-8 h-8 sm:w-7 sm:h-7" />
            <div>
              <CardTitle>Region of Interest</CardTitle>
              <CardDescription>
                Enable region-based detection for specific areas in the camera view
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {getRoiEnabledCount()}/{detectionClasses.length} Enabled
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
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Show ROI on Camera</Label>
              <p className="text-sm text-muted-foreground mr-4">
                Display ROI polygons overlay on camera view.
                <br />
                Note: ROI areas are only visible when at least <span className="text-red-500">one detection class has ROI enabled</span> for that area.
              </p>
            </div>
            <Switch
              checked={roiVisibility}
              onCheckedChange={setRoiVisibility}
            />
          </div>
          
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">Global ROI Control</Label>
              <p className="text-sm text-muted-foreground">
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
    </Card>
  );
} 