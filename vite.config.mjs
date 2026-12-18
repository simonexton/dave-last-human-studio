import tailwind from "@tailwindcss/vite";
export default {
  root: "ui",
  plugins: [tailwind()],
  build: { outDir: "../dist", emptyOutDir: true },
  test: { include: ["../tests/*.test.mjs"], environment: "node" },
};
