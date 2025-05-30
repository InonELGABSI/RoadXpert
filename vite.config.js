import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { viteStaticCopy } from "vite-plugin-static-copy";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      pwaAssets: {
        disabled: false,
        config: true,
      },
      manifest: {
        name: "RoadXpert",
        short_name: "RoadXpert",
        description: "Your eyes on the road",
        theme_color: "#ffffff",
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,wasm,onnx}'],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 30 * 1024 * 1024,
        clientsClaim: true,
      },
      devOptions: {
        enabled: false,
        navigateFallback: "index.html",
        suppressWarnings: true,
        type: "module",
      },
    }),
    viteStaticCopy({
      targets: [
        {
          src: 'node_modules/onnxruntime-web/dist/*.wasm',
          dest: 'static/js'
        },
        {
          src: 'node_modules/@tensorflow/tfjs-backend-wasm/dist/*.wasm',
          dest: '.'  // Copy to root directory for easier access
        }
      ]
    })
  ],
  optimizeDeps: {
    exclude: ['onnxruntime-web']
  },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    },
    // Configure MIME types for WASM files
    middlewareMode: false,
    // Add WASM file serving configuration
    fs: {
      allow: ['.']
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      fs: path.resolve(__dirname, "./empty.js"),
      path: path.resolve(__dirname, "./empty.js"),
      crypto: path.resolve(__dirname, "./empty.js"),
    },
  },
  assetsInclude: ['**/*.wasm', '**/*.onnx'],
  // Configure WASM file serving with proper MIME type
  define: {
    global: 'globalThis',
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      external: [],
      output: {
        // Ensure WASM files are properly handled
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const extType = info[info.length - 1];
          if (/\.(wasm)$/i.test(assetInfo.name)) {
            return `assets/[name].[hash][extname]`;
          }
          return `assets/[name].[hash][extname]`;
        }
      }
    }
  }
});
