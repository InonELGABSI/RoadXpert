import { Flag, MessageCircleWarning, Share } from "lucide-react";
import React from "react";

const BottomBar = () => {
  return (
    <div className="flex items-center justify-between flex-grow w-full p-4 px-8 bg-gradient-to-r from-[#1e293b] to-[#334155]/90">
      <button className="px-4 py-4 text-white rounded-full bg-zinc-800">
        <MessageCircleWarning />{" "}
      </button>
      <button className="px-4 py-4 text-white rounded-full bg-zinc-800">
        <Share />
      </button>
    </div>
  );
};

export default BottomBar;
