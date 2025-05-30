import { useState, useEffect } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import "@tensorflow/tfjs-backend-wasm";
import { useRuntime } from "@/contexts/RuntimeContext";

const useLoadModel = (initialModelName = "roadxpert_x1_1") => {
  // ניהול שם המודל בנפרד, כך שתוכל לעדכן אותו (למשל, מ־SelectModel)
  const [modelName, setModelName] = useState(initialModelName);
  const [model, setModel] = useState({
    net: null,
    inputShape: [1, 0, 0, 3],
    name: modelName,
  });
  const [loading, setLoading] = useState({ loading: true, progress: 0 });
  
  // Get runtime context
  const { runtime, isChangingBackend } = useRuntime();

  useEffect(() => {
    // Don't load model while backend is changing
    if (isChangingBackend) return;
    
    const loadModel = async () => {
      console.log(`🚀 Starting model load: ${modelName} on ${runtime} backend`);
      setLoading({ loading: true, progress: 0 });
      
      try {
        await tf.ready();
        
        const loadStartTime = performance.now();
        const modelUrl = `${modelName}_web_model/model.json`;
        
        console.log(`📥 Loading model from: ${modelUrl}`);
        const net = await tf.loadGraphModel(modelUrl, {
          onProgress: (fractions) => {
            setLoading({ loading: true, progress: fractions });
            console.log(`📊 Model loading progress: ${(fractions * 100).toFixed(1)}%`);
          },
        });
        
        console.log(`🔥 Warming up model on ${tf.getBackend()} backend...`);
        // warming up המודל
        const dummyInput = tf.ones(net.inputs[0].shape);
        const warmupStartTime = performance.now();
        const warmupResults = net.execute(dummyInput);
        await warmupResults.data(); // Ensure warmup completes
        const warmupEndTime = performance.now();
        
        const loadEndTime = performance.now();
        const totalLoadTime = (loadEndTime - loadStartTime).toFixed(2);
        const warmupTime = (warmupEndTime - warmupStartTime).toFixed(2);

        setLoading({ loading: false, progress: 1 });
        setModel({
          net,
          inputShape: net.inputs[0].shape,
          name: modelName,
        });

        tf.dispose([warmupResults, dummyInput]);
        
        // Enhanced success logging
        console.group(`✅ Model Loaded Successfully`);
        console.log(`🧠 Model: ${modelName}`);
        console.log(`⚙️ Backend: ${tf.getBackend()}`);
        console.log(`📐 Input Shape: [${net.inputs[0].shape.join(', ')}]`);
        console.log(`⏱️ Total Load Time: ${totalLoadTime}ms`);
        console.log(`🔥 Warmup Time: ${warmupTime}ms`);
        console.log(`📊 Memory After Load:`, tf.memory());
        console.groupEnd();
        
      } catch (error) {
        console.group(`❌ Model Load Failed`);
        console.error(`🧠 Model: ${modelName}`);
        console.error(`⚙️ Backend: ${tf.getBackend()}`);
        console.error(`💥 Error:`, error);
        console.groupEnd();
        
        setLoading({ loading: false, progress: 0 });
      }
    };

    loadModel();
  }, [modelName, runtime, isChangingBackend]); // Add runtime dependencies

  return { model, loading, setModelName };
};

export default useLoadModel;
