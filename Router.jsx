import React from "react";
import { Route, Routes } from "react-router";
import Home from "@/pages/Home/Home";
import Examples from "@/pages/Examples/Examples";

const Router = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/examples" element={<Examples />} />
      {/* <Route path="*" element={<NotFound />} /> */}
    </Routes>
  );
};

export default Router;
