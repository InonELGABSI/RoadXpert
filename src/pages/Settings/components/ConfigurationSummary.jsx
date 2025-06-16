import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ConfigurationSummary({
  getRoiEnabledCount,
  getTotalActiveAlertsCount,
  getConfiguredClassesCount,
}) {
  return (
    <>
      <CardHeader className="rounded-t-2xl">
        <CardTitle className="text-gray-950">Configuration Summary</CardTitle>
        <CardDescription className="text-gray-900">Overview of current alert settings</CardDescription>
      </CardHeader>
      <CardContent className="">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-4 text-center rounded-xl bg-gradient-to-br from-blue-50/80 to-cyan-50/80 border border-blue-200/50 shadow-sm">
            <div className="text-2xl font-bold text-blue-600 drop-shadow-sm">
              {getRoiEnabledCount()}
            </div>
            <div className="text-sm text-blue-800">ROI Enabled</div>
          </div>
          <div className="p-4 text-center rounded-xl bg-gradient-to-br from-emerald-50/80 to-green-50/80 border border-emerald-200/50 shadow-sm">
            <div className="text-2xl font-bold text-emerald-600 drop-shadow-sm">
              {getTotalActiveAlertsCount()}
            </div>
            <div className="text-sm text-emerald-800">Active Alerts</div>
          </div>
          <div className="p-4 text-center rounded-xl bg-gradient-to-br from-purple-50/80 to-pink-50/80 border border-purple-200/50 shadow-sm">
            <div className="text-2xl font-bold text-purple-600 drop-shadow-sm">
              {getConfiguredClassesCount()}
            </div>
            <div className="text-sm text-purple-800">Classes Configured</div>
          </div>
        </div>
      </CardContent>
    </>
  );
} 