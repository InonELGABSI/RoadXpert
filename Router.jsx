import React from "react";
import { Route, Routes } from "react-router";
import Home from "@/pages/Home/Home";
import Examples from "@/pages/Examples/Examples";
import StartDriving from "@/pages/StartDriving/StartDriving";
import CameraView from "@/pages/CameraView/CameraView";

const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<StartDriving />} />
      <Route path="/home" element={<Home />} />
      <Route path="/examples" element={<Examples />} />
      <Route path="/camera" element={<CameraView />} />
      {/* <Route path="*" element={<NotFound />} /> */}
    </Routes>
  );
};

export default Router;
