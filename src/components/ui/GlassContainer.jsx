import React from 'react';
import { cn } from '@/lib/utils';

const GlassContainer = ({ 
  children, 
  className = "", 
  variant = "default",
  blur = true,
  glow = false,
  pulse = false,
  ...props 
}) => {
  const baseClasses = "relative overflow-hidden";
  
  const variants = {
    default: "glass",
    dark: "glass-dark", 
    chip: "glass-chip backdrop-blur-md bg-white/8 ring-1 ring-white/12",
    bar: "backdrop-blur-lg bg-white/10 ring-1 ring-white/15 shadow-inner",
    "dark-bar": "backdrop-blur-lg bg-glass-dark ring-1 ring-white/10 shadow-inner",
  };

  const animations = cn(
    glow && "animate-glass-glow",
    pulse && "animate-glass-pulse"
  );

  return (
    <div
      className={cn(
        baseClasses,
        variants[variant],
        animations,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassContainer; 