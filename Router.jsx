import React from "react";
import { Route, Routes } from "react-router";
import Home from "@/pages/Home";
import Model from "@/pages/Model/Model";

const Router = () => {
  return (
    <Routes>
      {/* <Route path="/" element={<Home />} /> */}
      <Route path="/" element={<Model />} />
    </Routes>
  );
};

export default Router;
