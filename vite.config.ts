import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: [
        "**/telas do sistema/**",
        "**/telas da landing page/**",
        "**/PROPOSTA FLOW LOGOS/**",
        "**/Logos/**",
      ],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          supabase: ["@supabase/supabase-js"],
          vendor: ["react", "react-dom", "lucide-react", "date-fns"],
        },
      },
    },
  },
});
