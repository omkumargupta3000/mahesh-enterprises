import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import {fileURLToPath} from "node:url";

export default defineConfig({
  plugins: [react()],
  // Keep the development file server limited to client code and shared policy.
  server:{fs:{allow:[fileURLToPath(new URL("./",import.meta.url)),fileURLToPath(new URL("../shared/",import.meta.url))]}},
});
