import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import "./WelcomePopup.css";

const WelcomePopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLargeScreen, setIsLargeScreen] = useState(window.innerWidth >= 1024); // Check if screen is lg (1024px or larger)

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("hasSeenWelcome");
    if (!hasSeenWelcome) {
      setIsVisible(true);
      localStorage.setItem("hasSeenWelcome", "true");
    }

    // Check if ONNX model is loaded
    const checkModelLoaded = () => {
      if (window.ort) {
        setIsLoading(false);
      } else {
        setTimeout(checkModelLoaded, 100);
      }
    };

    // Check if fonts are loaded
    const checkFontsLoaded = () => {
      if (document.fonts.status === "loaded") {
        setIsLoading(false);
      } else {
        document.fonts.ready.then(() => {
          setIsLoading(false);
        });
      }
    };

    // Set a timeout to prevent infinite loading
    const loadingTimeout = setTimeout(() => {
      setIsLoading(false);
    }, 5000); // 5 seconds timeout

    checkModelLoaded();
    checkFontsLoaded();

    // Handle responsive design
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1024);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      clearTimeout(loadingTimeout);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleGetStarted = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <motion.div
      className="welcome-popup"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="welcome-content"
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100 }}
        style={{ padding: isLargeScreen ? "2rem" : "1rem" }} // Apply responsive padding
      >
        <h1>Welcome to RoadXpert</h1>
        <p>Your journey to better driving starts here</p>
        {isLoading ? (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <p>Loading resources...</p>
          </div>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleGetStarted}
          >
            Get Started
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WelcomePopup;
