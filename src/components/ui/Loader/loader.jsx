import React from "react";
import Lottie from "lottie-react";
import animationData from "../../../lottie/bicycle-animation.json";
import "./loader.css"; 

const Loader = ({ children }) => {
  return (
    <div className="wrapper">
      <div className="lottie-container">
        <Lottie
          animationData={animationData}
          loop
          autoplay
          className="lottie-animation"
        />
        <div className="spinner" />
        <p>{children}</p>
      </div>
    </div>
  );
};

export default Loader;
