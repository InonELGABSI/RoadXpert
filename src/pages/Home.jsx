import { Button } from "@/components/ui/button";
import React from "react";
import FaceLandmarks from "./FaceLandmarks";
import Facemesh from "./Facemesh";

const Home = () => {
  return (
    <>
      <Button>Click me</Button>
      {/* <FaceLandmarks /> */}
      <Facemesh />
    </>
  );
};

export default Home;
