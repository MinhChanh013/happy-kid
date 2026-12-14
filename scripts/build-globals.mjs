import fs from "fs";
import path from "path";

const root = path.join(process.cwd(), "scripts");
const out = path.join(process.cwd(), "app", "globals.css");
const head = ['@import "tailwindcss";', "", ':root{--blue:#287bc0;--blue-dark:#175f9d;--blue-soft:#eaf5fc;--yellow:#f7dc78;--ink:#26394b;--muted:#6d7d8c;--line:#e6edf2;--surface:#fff;--soft:#f7fbfe;--green:#8fbd45}'];
const body = ["globals-chunk-base.css", "globals-chunk-hero-trust.css", "globals-chunk-pages-admin.css"].map((f) =>
  fs.readFileSync(path.join(root, f), "utf8").trim()
);
fs.writeFileSync(out, [...head, ...body].join("\n") + "\n", "utf8");
console.log("Wrote", out);