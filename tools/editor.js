// Local editing is opt-in. The static server and exported website have no write endpoints.
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { init, publishAssets, build, local, readData, renderProfile } = require("./build");
const { schema } = require("../src/core/profile");
const { designs, colorTitles } = require("../src/core/appearance");
const editor = path.resolve(__dirname, "../src/web/editor");
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/editor.js", ["editor.js", "text/javascript"]],
  ["/editor.css", ["editor.css", "text/css"]],
]);

init(true);
publishAssets();
const { serve, listen } = require("./serve");

function replace(name, contents) {
  const temp = path.join(local, randomUUID() + ".tmp");
  fs.writeFileSync(temp, contents, { flag: "wx", mode: 0o600 });
  try {
    fs.renameSync(temp, path.join(local, name));
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

function save(profile, original) {
  const previous = readData(local, "cv.json").toString();
  if (previous !== original) throw new Error("The CV changed on disk. Reload before saving.");
  const source = JSON.stringify(profile, null, 2) + "\n";
  if (source !== previous) {
    replace("cv.backup.json", previous);
    replace("cv.json", source);
  }
  try {
    build();
  } catch (error) {
    replace("cv.json", previous);
    throw error;
  }
  return source;
}

listen(async (req, res) => {
  const host = "127.0.0.1:" + req.socket.localPort;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const reply = (code, data) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (req.headers.host !== host) return reply(403, {});
  try {
    if (req.method === "GET") {
      if (files.has(req.url)) {
        const [file, type] = files.get(req.url);
        const body = fs.readFileSync(path.join(editor, file));
        res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
        return res.end(body);
      }
      const route = req.url.split("?")[0];
      if (route === "/comparar.html" || route === "/index.html") {
        const profile = JSON.parse(readData(local, "cv.json"));
        const page = renderProfile(profile);
        res.setHeader("X-Frame-Options", "SAMEORIGIN");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(route === "/index.html" ? page.html : page.comparator);
      }
      if (req.url.startsWith("/assets/")) return serve(req, res);
      if (req.url === "/profile" && req.headers["x-resume-editor"] === "1") {
        const source = readData(local, "cv.json").toString();
        return reply(200, { source, schema, designs, colorTitles });
      }
      return reply(404, {});
    }
    if (req.method !== "POST" || !["/save", "/preview"].includes(req.url) ||
        req.headers.origin !== "http://" + host || req.headers["x-resume-editor"] !== "1" ||
        req.headers["content-type"] !== "application/json") return reply(403, {});
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 2_000_000) return reply(413, { error: "Profile too large." });
      chunks.push(chunk);
    }
    const { profile, original } = JSON.parse(Buffer.concat(chunks).toString());
    const { html } = renderProfile(profile);
    if (req.url === "/preview") return reply(200, { html });
    return reply(200, { source: save(profile, original) });
  } catch (error) {
    reply(400, { error: error.message });
  }
});
