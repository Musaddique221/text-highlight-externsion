import { cpSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const dist = resolve(root, "dist");

mkdirSync(dist, { recursive: true });

cpSync(resolve(root, "manifest.json"), resolve(dist, "manifest.json"));
cpSync(resolve(root, "icons"), resolve(dist, "icons"), { recursive: true });
cpSync(resolve(root, "src/content/content.js"), resolve(dist, "content.js"));
cpSync(resolve(root, "src/content/content.css"), resolve(dist, "content.css"));
cpSync(resolve(root, "src/background/background.js"), resolve(dist, "background.js"));

console.log("Static files copied into dist/. Extension ready to load unpacked from the 'dist' folder.");
