import { Settings } from "lucide-react";
import React from "react";
import { Link } from "react-router";

const TopBar = () => {
  return (
    <div className="flex items-center justify-between flex-grow w-full p-4 bg-gradient-to-r from-[#1e293b] to-[#334155]/90">
      <div className="flex items-center justify-center text-4xl text-white cursor-pointer tracking-in-contract-bck">
        RoadXpert
      </div>
      <Link to="/settings" className="flex items-center justify-center p-2 sm:p-1 touch-manipulation">
        <Settings className="w-10 h-10 sm:w-8 sm:h-8 text-white cursor-pointer" />
      </Link>
    </div>
  );
};

export default TopBar;
