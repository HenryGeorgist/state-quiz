import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";


// Vite's dev-server proxy (http-proxy) supports the same target/rewrite/changeOrigin.
export default defineConfig({
  base: "/state-quiz/",
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/fcc": {
        target: "https://geo.fcc.gov",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/fcc/, ""),
      },
    },
  },

});