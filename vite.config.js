import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { seiten } from "./seiten/seiten-plugin.js";

const datei = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  appType: "mpa",
  plugins: [seiten()],
  build: {
    target: ["safari16.4", "firefox115", "chrome111", "edge111"],
    rollupOptions: { input: [datei("index.html"), datei("tabellen.html"), datei("grammatik.html")] },
  },
  test: { include: ["test/**/*.test.js"] },
});
