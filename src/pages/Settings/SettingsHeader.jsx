import React from "react";
import { X } from "lucide-react";
import { Link } from "react-router";

const SettingsHeader = ({ onClose }) => {
  return (
    <div className="relative w-full">
      <Link to="/camera">
        <button
          className="fixed p-[2px] rounded-full top-4 right-4 bg-gray-300 hover:bg-gray-200 focus:outline-none z-[9999]"
          onClick={onClose}
          aria-label="Close"
        >
          <X className="w-6 h-6 text-gray-700" />
        </button>
      </Link>
    </div>
  );
};

export default SettingsHeader;
