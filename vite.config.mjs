import tailwind from "@tailwindcss/vite";
export default {
  root: "ui",
  plugins: [tailwind()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      output: { manualChunks: { markdown: ["react-markdown", "remark-gfm"] } },
    },
  },
  test: { include: ["../tests/*.test.mjs"], environment: "node" },
};
