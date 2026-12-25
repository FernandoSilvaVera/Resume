// Serve only the generated directory over loopback.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { link } = require("../src/discovery/http");
const root = fs.realpathSync(path.resolve(__dirname, "../public"));
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
};
function serve(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end();
  }
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    const home = url.pathname === "/" || url.pathname === "/index.html";
    const published = fs.existsSync(path.join(root, "llms.txt"));
    let route = home ? "index.html" : decodeURIComponent(url.pathname);
    if (published && (url.pathname === "/cv.md" || (home && req.headers.accept?.toLowerCase() === "text/markdown")))
      route = "CV.md";
    const file = fs.realpathSync(path.join(root, route));
    const name = path.relative(root, file);
    const mime = name === "CV.md" || name === "index.md" ? "text/markdown; charset=utf-8"
      : name === "llms.txt" ? "text/plain; charset=utf-8" : types[path.extname(file)];
    if (!file.startsWith(root + path.sep) || !mime || !fs.statSync(file).isFile()) throw new Error();
    if (published && home) res.setHeader("Vary", "Accept");
    if (published && (name === "index.html" || mime === "application/pdf")) res.setHeader("Link", link);
    if (path.extname(file) === ".woff2") res.setHeader("Access-Control-Allow-Origin", "*");
    res.writeHead(200, { "Content-Type": mime, "Cache-Control": "no-store" });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404);
    res.end("File not found");
  }
}

const server = http.createServer(serve);
server.listen(Number(process.env.PORT || 8080), "127.0.0.1", () => {
  console.log("http://127.0.0.1:" + server.address().port + "/");
});
