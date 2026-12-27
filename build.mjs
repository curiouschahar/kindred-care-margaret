// Copy only the public application and third-party notices into the static site.
import { cpSync, mkdirSync, statSync } from "node:fs";
import { lines } from "./lines.js";

const site = new URL("./dist/", import.meta.url);
mkdirSync(site, {recursive:true});
for (const path of [
  "index.html", "mark.svg", "style.css", "app.js", "icons.js",
  "capture.js", "speech.js", "scenario.js", "lines.js",
  "asr", "fonts", "images", "voice", "THIRD-PARTY.md",
]) {
  cpSync(new URL(path, import.meta.url), new URL(path, site), {recursive:true});
}
for (const i of lines.keys()) {
  if (statSync(new URL("voice/" + i + ".mp3", site)).size < 1000) {
    throw new Error("Empty voice clip " + i);
  }
}
if (statSync(new URL("asr/small.tar.gz", site)).size !== 41206351) {
  throw new Error("Missing or incomplete speech model");
}
console.log("Static site built in dist/ with " + lines.length + " voice clips.");
