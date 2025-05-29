import React from "react";
import { cn } from "@/lib/utils";

const Slider = React.forwardRef(({ className, value, onValueChange, min = 0, max = 100, step = 1, ...props }, ref) => {
  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value);
    if (onValueChange) {
      onValueChange([newValue]);
    }
  };

  const currentValue = Array.isArray(value) ? value[0] : value;
  const percentage = ((currentValue - min) / (max - min)) * 100;

  return (
    <>
      <style>
        {`
          .custom-slider::-webkit-slider-thumb {
            appearance: none;
            height: 16px;
            width: 16px;
            border-radius: 50%;
            background: white;
            cursor: pointer;
            border: 2px solid #3b82f6;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            transition: all 0.15s ease-in-out;
          }
          
          .custom-slider::-webkit-slider-thumb:hover {
            background: #eff6ff;
            transform: scale(1.1);
          }
          
          .custom-slider::-webkit-slider-track {
            background: transparent;
            border-radius: 4px;
          }
          
          .custom-slider::-moz-range-thumb {
            appearance: none;
            height: 16px;
            width: 16px;
            border-radius: 50%;
            background: white;
            cursor: pointer;
            border: 2px solid #3b82f6;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          
          .custom-slider::-moz-range-track {
            background: transparent;
            border-radius: 4px;
            border: none;
          }
        `}
      </style>
      <div className={cn("relative flex items-center w-full", className)}>
        <div className="relative w-full">
          {/* Track background */}
          <div className="h-2 bg-gray-200 rounded-lg">
            {/* Progress fill */}
            <div 
              className="h-2 bg-blue-600 rounded-lg transition-all duration-150 ease-in-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
          
          {/* Range input */}
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={currentValue}
            onChange={handleChange}
            className="absolute top-0 w-full h-2 bg-transparent appearance-none cursor-pointer focus:outline-none custom-slider"
            style={{ background: 'transparent' }}
            {...props}
          />
        </div>
      </div>
    </>
  );
});

Slider.displayName = "Slider";

export { Slider }; 