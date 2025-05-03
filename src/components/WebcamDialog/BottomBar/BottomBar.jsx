import React from "react";

const BottomBar = () => {
  return (
    <div className="flex items-center justify-between flex-grow w-full p-4 bg-black bg-opacity-50">
      <button className="px-4 py-2 text-white bg-red-500 rounded">Stop</button>
      <button className="px-4 py-2 text-white bg-green-500 rounded">
        Start
      </button>
    </div>
  );
};

export default BottomBar;
