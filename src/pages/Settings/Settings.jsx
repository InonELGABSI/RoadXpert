import AlertManagement from "./AlertManagement";
import ModelPerformanceSelector from "./ModelPerformanceSelector";
import SettingsHeader from "./SettingsHeader";

const Settings = () => {
  return (
    <>
      <div className="h-screen overflow-y-auto bg-gray-50 ">
        <SettingsHeader />
        <div className="p-6 mx-auto space-y-6 max-w-7xl">
          <ModelPerformanceSelector />
          <AlertManagement />
        </div>
      </div>
    </>
  );
};

export default Settings;
