import { history } from "./history.mjs";
import http from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { extname } from "node:path";
import { prices, inflation, urls } from "./feeds.mjs";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const files = new Set(await readdir("dist", { recursive: true }));
const cache = {},
  pending = {};
async function load(id) {
  if (cache[id]?.until > Date.now()) return cache[id].body;
  if (!pending[id])
    pending[id] = (async () => {
      if (id === "history") {
        const series = await history();
        if (!Object.keys(series).length) throw Error("History unavailable");
        const body = JSON.stringify(series);
        cache[id] = { until: Date.now() + 21600000, body };
        return body;
      }
      const res = await fetch(urls[id], { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw Error(String(res.status));
      const body = JSON.stringify(
        id === "cpi"
          ? inflation(await res.text())
          : prices(id, await res.json()),
      );
      cache[id] = {
        until: Date.now() + (id === "cpi" ? 3600000 : 45000),
        body,
      };
      return body;
    })().finally(() => delete pending[id]);
  return pending[id];
}
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};
http
  .createServer(async (req, res) => {
    try {
      let path = req.url.split("?")[0].slice(1) || "index.html";
      res.setHeader("Cache-Control", "no-store");
      if (["api/tg", "api/nob", "api/cpi", "api/history"].includes(path)) {
        if (req.headers.origin === "null")
          res.setHeader("Access-Control-Allow-Origin", "null");
        res.setHeader("Content-Type", "application/json");
        res.end(await load(path.slice(4)));
        return;
      }
      if (!files.has(path) || !mime[extname(path)]) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader("Content-Type", mime[extname(path)]);
      res.end(await readFile("dist/" + path));
    } catch (error) {
      console.warn(req.url, error.message);
      res.writeHead(503).end("{}");
    }
  })
  .listen(Number(process.env.PORT || 4196), "127.0.0.1", () =>
    console.log("Folio http://127.0.0.1:" + (process.env.PORT || 4196)),
  );
