import { useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";

const useLoadModel = (initialModelName = "roadxpert_x1_1") => {
  // ניהול שם המודל בנפרד, כך שתוכל לעדכן אותו (למשל, מ־SelectModel)
  const [modelName, setModelName] = useState(initialModelName);
  const [model, setModel] = useState({
    net: null,
    inputShape: [1, 0, 0, 3],
    name: modelName,
  });
  const [loading, setLoading] = useState({ loading: true, progress: 0 });

  useEffect(() => {
    tf.ready().then(async () => {
      const modelUrl = `${modelName}_web_model/model.json`;
      const net = await tf.loadGraphModel(modelUrl, {
        onProgress: (fractions) => {
          setLoading({ loading: true, progress: fractions });
        },
      });
      // warming up המודל
      const dummyInput = tf.ones(net.inputs[0].shape);
      const warmupResults = net.execute(dummyInput);

      setLoading({ loading: false, progress: 1 });
      setModel({
        net,
        inputShape: net.inputs[0].shape,
        name: modelName,
      });

      tf.dispose([warmupResults, dummyInput]);
    });
  }, [modelName]);

  return { model, loading, setModelName };
};

export default useLoadModel;
