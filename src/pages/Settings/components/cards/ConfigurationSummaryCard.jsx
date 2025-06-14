import React from "react";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

export default function ConfigurationSummaryCard({
  getRoiEnabledCount,
  detectionClasses,
  getTotalActiveAlertsCount,
  getConfiguredClassesCount,
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration Summary</CardTitle>
        <CardDescription>Overview of current alert settings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-4 text-center rounded-lg bg-blue-50">
            <div className="text-2xl font-bold text-blue-600">
              {getRoiEnabledCount()}
            </div>
            <div className="text-sm text-blue-800">ROI Enabled</div>
          </div>
          <div className="p-4 text-center rounded-lg bg-green-50">
            <div className="text-2xl font-bold text-green-600">
              {getTotalActiveAlertsCount()}
            </div>
            <div className="text-sm text-green-800">Active Alerts</div>
          </div>
          <div className="p-4 text-center rounded-lg bg-purple-50">
            <div className="text-2xl font-bold text-purple-600">
              {getConfiguredClassesCount()}
            </div>
            <div className="text-sm text-purple-800">Classes Configured</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 