import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tailwindcss(),
    tanstackStart({
      // Route TanStack Start's bundled server entry through src/server.ts, our
      // SSR error wrapper.
      server: { entry: "server" },
    }),
    viteReact(),
    // Railway runs a Node process, so build a plain Node server rather than an
    // edge bundle. `PORT` is supplied by Railway at runtime.
    nitro({ preset: "node-server" }),
  ],
  server: {
    port: Number(process.env["PORT"] ?? 5173),
    host: true,
  },
  preview: {
    port: Number(process.env["PORT"] ?? 4173),
    host: true,
  },
});
