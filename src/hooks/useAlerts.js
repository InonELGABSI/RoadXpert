// Custom hook for easy context usage
import {useContext} from "react";
import { AlertsContext } from "../context/AlertsContext.jsx";

export const useAlerts = () => {
    const context = useContext(AlertsContext);
    if (!context) {
      throw new Error("useAlerts must be used within an AlertsProvider");
    }
    return context;
  }; 