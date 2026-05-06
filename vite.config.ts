import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8083,
    hmr: {
      overlay: false,
    },
    proxy: {
      '/auth':          { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/conversations': { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/folders':       { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/settings':      { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/transcribe':    { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/webhook':       { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/files':         { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/sync':          { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/upload':        { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
      '/finance':       { target: 'https://groq.trazzidely.com.br', changeOrigin: true },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "apple-touch-icon.png", "logo-192x192.png", "logo-512x512.png"],
      workbox: {
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        name: "Nova IA",
        short_name: "Nova IA",
        description: "Seu assistente de IA privado",
        theme_color: "#3B82F6",
        background_color: "#0F1117",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [
          {
            src: "/logo-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "/logo-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
