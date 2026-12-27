// Optional static development server. Only the prototype folder is served.
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { extname } from "node:path";
const types = {
  ".js": "text/javascript; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
  ".gz": "application/gzip",
};
const site = createServer((req, res) => {
  let path = req.url.split("?")[0];
  if (path === "/") path = "/index.html";
  if (
    !/^\/(?:asr\/|images\/|fonts\/|voice\/)?[a-z0-9][a-z0-9._-]*$/i.test(
      path,
    ) ||
    !types[extname(path)] ||
    !["GET", "HEAD"].includes(req.method)
  ) {
    res.writeHead(404).end();
    return;
  }
  try {
    const f = fileURLToPath(new URL("." + path, import.meta.url));
    res.writeHead(200, {
      "Content-Type": types[extname(f)],
      "Content-Length": statSync(f).size,
      "X-Content-Type-Options": "nosniff",
    });
    if (req.method === "HEAD") return res.end();
    createReadStream(f)
      .on("error", () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(404).end();
  }
});
site.listen(8123, "127.0.0.1", () =>
  console.log(
    "Open http://127.0.0.1:8123 in Chrome or Edge. Press Ctrl+C to close.",
  ),
);
