// Local editing is opt-in. The static server and exported website have no write endpoints.
const fs = require("node:fs");
const path = require("node:path");
const { init, publishAssets, downloadFiles, local: defaultFolder, renderProfile } = require("./build");
const { schema } = require("../src/core/profile");
const { designs, colorTitles } = require("../src/core/appearance");
const editor = path.resolve(__dirname, "../src/web/editor");
const files = new Map([
  ["/", ["index.html", "text/html"]],
  ["/editor.js", ["editor.js", "text/javascript"]],
  ["/editor.css", ["editor.css", "text/css"]],
]);

const { parseMarkdown, toMarkdown } = require("../src/markdown/profile");
const { load, select } = require("../src/sources/profile");
const input = select({ editor: true });
const { folder: local, file } = input;
const markdown = file === "CV.md";
if (!markdown && local === defaultFolder) init(true);
if (markdown) load(input);
publishAssets();
const { serve, listen } = require("./serve");

// The app serves shared assets from startup. Only replace profile-specific output on save.
function save(profile, original, page) {
  const { source: previous, activity } = load(input);
  if (previous !== original) throw new Error("The CV changed on disk. Reload before saving.");
  const source = markdown ? toMarkdown(profile, activity) : JSON.stringify(profile, null, 2) + "\n";
  if (markdown && !require("node:util").isDeepStrictEqual(parseMarkdown(source).profile, profile)) {
    throw new Error("Cannot save this text losslessly. Check spacing and line breaks in headings and fields.");
  }
  const output = path.resolve(__dirname, "../public");
  const files = new Map([
    [path.join(output, "index.html"), page.html],
    [path.join(output, "comparar.html"), page.comparator],
    [path.join(output, "favicon.svg"), page.favicon],
  ]);
  if (source !== previous) {
    files.set(path.join(local, markdown ? "CV.backup.md" : "cv.backup.json"), previous);
    files.set(path.join(local, file), source);
  }
  // Withhold stale downloads until the next PDF build.
  for (const pdf of downloadFiles(output)) if (fs.existsSync(pdf)) files.set(pdf, null);

  const stage = fs.mkdtempSync(path.join(local, ".save-"));
  const undo = [];
  let preserve = false;
  function move(from, to) {
    fs.renameSync(from, to);
    undo.push(() => fs.renameSync(to, from));
  }
  try {
    const changes = [...files].map(([target, contents], index) => {
      const temp = path.join(stage, String(index));
      if (contents !== null) fs.writeFileSync(temp, contents, { mode: 0o600 });
      return { target, temp, remove: contents === null };
    });
    for (const { target, temp, remove } of changes) {
      const existing = fs.lstatSync(target, { throwIfNoEntry: false });
      if (existing) {
        if (!existing.isFile()) throw new Error("Expected a file at " + path.basename(target));
        move(target, temp + ".old");
      }
      if (!remove) move(temp, target);
    }
    return source;
  } catch (error) {
    for (const restore of undo.reverse()) {
      try { restore(); } catch { preserve = true; }
    }
    if (preserve) throw new Error("Could not restore every file. Recovery directory: " + stage);
    throw error;
  } finally {
    if (!preserve) fs.rmSync(stage, { recursive: true, force: true });
  }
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
        const { profile, activity } = load(input);
        const page = renderProfile(profile, local, false, "", activity);
        res.setHeader("X-Frame-Options", "SAMEORIGIN");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(route === "/index.html" ? page.html : page.comparator);
      }
      if (req.url.startsWith("/assets/")) return serve(req, res);
      if (req.url === "/profile" && req.headers["x-resume-editor"] === "1") {
        const { source, profile } = load(input);
        return reply(200, { source, profile, markdown, schema, designs, colorTitles });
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
    const page = renderProfile(profile, local, false, "", markdown ? load(input).activity : undefined);
    if (req.url === "/preview") return reply(200, { html: page.html });
    return reply(200, { source: save(profile, original, page) });
  } catch (error) {
    reply(400, { error: error.message });
  }
});
