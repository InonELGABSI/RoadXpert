import { useState, useEffect, useRef } from "react";
import * as tf from "@tensorflow/tfjs";
import "@tensorflow/tfjs-backend-webgl";
import "@tensorflow/tfjs-backend-wasm";
import { useRuntime } from "@/contexts/RuntimeContext";

const useLoadModel = (initialModelName = "roadxpert_x1") => {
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
  
  // Ref to track if component is mounted and loading state
  const isMountedRef = useRef(true);
  const isLoadingRef = useRef(false);
  const currentModelRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // Cleanup on unmount
      if (currentModelRef.current) {
        console.log('🧹 Cleaning up model on unmount');
        try {
          currentModelRef.current.dispose();
        } catch (error) {
          console.warn('Warning during model cleanup:', error);
        }
        currentModelRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Don't load model while backend is changing
    if (isChangingBackend) {
      console.log('⏸️ Skipping model load - backend is changing');
      return;
    }

    // Prevent concurrent loading attempts
    if (isLoadingRef.current) {
      console.log('⏸️ Skipping model load - already loading');
      return;
    }
    
    const loadModel = async () => {
      // Early exit if component unmounted
      if (!isMountedRef.current) {
        console.log('⏸️ Component unmounted, canceling model load');
        return;
      }

      isLoadingRef.current = true;
      console.log(`🚀 Starting model load: ${modelName} on ${runtime} backend`);
      
      // Only update loading state if component is still mounted
      if (isMountedRef.current) {
        setLoading({ loading: true, progress: 0 });
      }
      
      try {
        console.log('🔄 Waiting for TensorFlow.js to be ready...');
        await tf.ready();
        
        // Check if component is still mounted after async operation
        if (!isMountedRef.current) {
          console.log('⏸️ Component unmounted during tf.ready()');
          return;
        }
        
        console.log(`✅ TensorFlow.js ready with backend: ${tf.getBackend()}`);
        
        const loadStartTime = performance.now();
        const modelUrl = `${modelName}_web_model/model.json`;
        const fullUrl = window.location.origin + '/' + modelUrl;
        
        console.log(`📥 Loading model from: ${modelUrl}`);
        console.log(`🌐 Full URL: ${fullUrl}`);
        
        // Check if model file exists first
        try {
          const response = await fetch(fullUrl, { method: 'HEAD' });
          if (!response.ok) {
            throw new Error(`Model file not found: ${response.status} ${response.statusText}`);
          }
          console.log('✅ Model file exists and is accessible');
        } catch (fetchError) {
          console.error('❌ Failed to check model file:', fetchError);
          throw new Error(`Model file check failed: ${fetchError.message}`);
        }

        // Check if component is still mounted before proceeding
        if (!isMountedRef.current) {
          console.log('⏸️ Component unmounted during file check');
          return;
        }
        
        // Dispose previous model if it exists
        if (currentModelRef.current) {
          console.log('🧹 Disposing previous model');
          try {
            currentModelRef.current.dispose();
          } catch (error) {
            console.warn('Warning during previous model disposal:', error);
          }
          currentModelRef.current = null;
        }
        
        const net = await tf.loadGraphModel(modelUrl, {
          onProgress: (fractions) => {
            // Only update progress if component is still mounted
            if (isMountedRef.current) {
              setLoading({ loading: true, progress: fractions });
              console.log(`📊 Model loading progress: ${(fractions * 100).toFixed(1)}%`);
            }
          },
        });
        
        // Check if component is still mounted after model loading
        if (!isMountedRef.current) {
          console.log('⏸️ Component unmounted during model loading, disposing loaded model');
          if (net) {
            try {
              net.dispose();
            } catch (error) {
              console.warn('Warning during model disposal after unmount:', error);
            }
          }
          return;
        }
        
        if (!net) {
          throw new Error('Model loading returned null');
        }
        
        console.log(`🔥 Warming up model on ${tf.getBackend()} backend...`);
        console.log(`📐 Model input shape: [${net.inputs[0].shape.join(', ')}]`);
        
        // warming up המודל
        const dummyInput = tf.ones(net.inputs[0].shape);
        const warmupStartTime = performance.now();
        const warmupResults = net.execute(dummyInput);
        await warmupResults.data(); // Ensure warmup completes
        const warmupEndTime = performance.now();
        
        // Check if component is still mounted before setting final state
        if (!isMountedRef.current) {
          console.log('⏸️ Component unmounted during warmup, cleaning up');
          tf.dispose([warmupResults, dummyInput, net]);
          return;
        }
        
        const loadEndTime = performance.now();
        const totalLoadTime = (loadEndTime - loadStartTime).toFixed(2);
        const warmupTime = (warmupEndTime - warmupStartTime).toFixed(2);

        // Store reference to current model
        currentModelRef.current = net;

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
        // Only log error if component is still mounted
        if (isMountedRef.current) {
          console.group(`❌ Model Load Failed`);
          console.error(`🧠 Model: ${modelName}`);
          console.error(`⚙️ Backend: ${tf.getBackend()}`);
          console.error(`🌐 Runtime: ${runtime}`);
          console.error(`🔄 Backend Changing: ${isChangingBackend}`);
          console.error(`💥 Error:`, error);
          
          // Additional debugging info
          if (error.message.includes('fetch')) {
            console.error('🌐 This appears to be a network/file access error');
            console.error('🔍 Check that the model files exist in the public directory');
            console.error('🔍 Check browser network tab for failed requests');
          }
          
          if (error.message.includes('backend')) {
            console.error('⚙️ This appears to be a backend initialization error');
            console.error('🔍 Try switching between different performance modes');
          }
          
          console.groupEnd();
          
          setLoading({ loading: false, progress: 0 });
          
          // Set model to error state but keep structure
          setModel({
            net: null,
            inputShape: [1, 0, 0, 3],
            name: modelName,
            error: error.message
          });
        }
      } finally {
        isLoadingRef.current = false;
      }
    };

    loadModel();
  }, [modelName, runtime, isChangingBackend]); // Add runtime dependencies

  return { model, loading, setModelName };
};

export default useLoadModel;
