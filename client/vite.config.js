import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const postsServiceUrl = process.env.POSTS_SERVICE_URL || "http://localhost:4000";
const commentsServiceUrl =
  process.env.COMMENTS_SERVICE_URL || "http://localhost:4001";
const queryServiceUrl = process.env.QUERY_SERVICE_URL || "http://localhost:4002";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    allowedHosts: ["localhost", "127.0.0.1", "client"],
    proxy: {
      "/posts/create": {
        target: postsServiceUrl,
        changeOrigin: true,
      },
      "^/posts/[^/]+/comments$": {
        target: commentsServiceUrl,
        changeOrigin: true,
      },
      "/posts": {
        target: queryServiceUrl,
        changeOrigin: true,
      },
    },
  },
});
