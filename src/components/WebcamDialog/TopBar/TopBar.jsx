import { Settings } from "lucide-react";
import React from "react";

const TopBar = () => {
  return (
    <div className="flex items-center justify-between flex-grow w-full p-4 bg-black/50">
      <h1 className="text-xl text-white">Webcam Detection</h1>
      <Settings className="w-8 h-8 text-white cursor-pointer" />
    </div>
  );
};

export default TopBar;
