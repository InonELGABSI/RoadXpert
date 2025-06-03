import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router";

// Global error handler for unhandled errors
window.addEventListener('error', (event) => {
  console.group('🚨 Unhandled Error');
  console.error('Error:', event.error);
  console.error('Message:', event.message);
  console.error('Source:', event.filename);
  console.error('Line:', event.lineno);
  console.error('Column:', event.colno);
  console.groupEnd();
  
  // Don't prevent default - let React handle it
  return false;
});

// Global handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.group('🚨 Unhandled Promise Rejection');
  console.error('Reason:', event.reason);
  console.error('Promise:', event.promise);
  console.groupEnd();
  
  // Prevent default only for specific cases
  if (event.reason?.message?.includes('Failed to fetch') || 
      event.reason?.message?.includes('Load failed') ||
      event.reason?.message?.includes('The operation was aborted')) {
    console.log('🛡️ Suppressing network/abort error during fast refresh');
    event.preventDefault();
  }
});

// TensorFlow.js specific error handling
if (typeof window !== 'undefined') {
  // Override console.error to catch TensorFlow.js errors
  const originalConsoleError = console.error;
  console.error = (...args) => {
    const message = args.join(' ');
    
    // Suppress specific TensorFlow.js errors during fast refresh
    if (message.includes('disposed') || 
        message.includes('backend') ||
        message.includes('WebGL') ||
        message.includes('tensor')) {
      console.group('🛡️ TensorFlow.js Error (Suppressed during fast refresh)');
      originalConsoleError(...args);
      console.groupEnd();
      return;
    }
    
    // Log other errors normally
    originalConsoleError(...args);
  };
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
