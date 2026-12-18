import { fileURLToPath } from "node:url";
import { context } from "./library.mjs";
const result = context(
  fileURLToPath(new URL("../", import.meta.url)),
  !process.argv.includes("--check"),
);
console.log(
  result.count +
    " records validated" +
    (result.stale ? " - stale snapshots" : ""),
);
