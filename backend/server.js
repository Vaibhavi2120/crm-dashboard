import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const COLLECTIONS = [
  "persona",
  "journey",
  "competitors",
  "clients",
  "leads",
  "groups",
  "tasks",
  "invoices",
  "team",
  "services",
  "dsc",
  "fsigner",
];
const ALLOWED = new Set(COLLECTIONS);

/* ---------- tiny JSON file database ---------- */

fs.mkdirSync(DATA_DIR, { recursive: true });

let db = {};
try {
  db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
} catch {
  db = {};
}

function persist() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

/* ---------- backend page (served at http://localhost:5000) ---------- */

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>CRMFlow API</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, Arial, sans-serif; background: #f5f7fa; color: #1e293b; }
  header { background: #10243a; color: #fff; padding: 22px 36px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between; }
  header h1 { margin: 0; font-size: 22px; }
  header h1 span { color: #38bdf8; }
  .pill { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; padding: 8px 14px; border-radius: 999px; background: rgba(255,255,255,.1); }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: #f59e0b; }
  .ok .dot { background: #10b981; box-shadow: 0 0 0 4px rgba(16,185,129,.25); }
  .bad .dot { background: #ef4444; }
  main { max-width: 1250px; margin: 24px auto; padding: 0 20px; }
  .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 16px; margin-bottom: 20px; }
  .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 2px rgba(16,36,58,.06), 0 2px 8px -2px rgba(16,36,58,.08); }
  .stat { padding: 18px 20px; transition: transform .2s, box-shadow .2s; }
  .stat:hover { transform: translateY(-3px); box-shadow: 0 14px 28px -12px rgba(16,36,58,.35); }
  .stat p { margin: 0; font-size: 13px; color: #64748b; }
  .stat h3 { margin: 8px 0 0; font-size: 28px; color: #142b43; }
  .layout { display: grid; grid-template-columns: 250px 1fr; gap: 20px; align-items: start; }
  @media (max-width: 800px) { .layout { grid-template-columns: 1fr; } }
  .list { padding: 8px; }
  .item { width: 100%; display: flex; justify-content: space-between; align-items: center; border: 0; background: transparent; padding: 11px 14px; border-radius: 8px; font-size: 14px; cursor: pointer; color: #334155; text-align: left; transition: background .15s; }
  .item:hover { background: #f0f9ff; }
  .item.on { background: #347e9b; color: #fff; }
  .badge { font-size: 12px; background: #e0f2fe; color: #347e9b; padding: 2px 9px; border-radius: 999px; }
  .item.on .badge { background: rgba(255,255,255,.25); color: #fff; }
  .head { padding: 18px 22px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
  .head h2 { margin: 0; font-size: 18px; color: #142b43; }
  input, button.btn { font: inherit; font-size: 14px; }
  input { border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px 12px; outline: none; }
  input:focus { border-color: #347e9b; box-shadow: 0 0 0 4px #e0f2fe; }
  button.btn { border: 1px solid #e2e8f0; background: #fff; border-radius: 8px; padding: 9px 14px; cursor: pointer; }
  button.btn:hover { background: #f8fafc; }
  button.go { background: #347e9b; color: #fff; border-color: #347e9b; }
  button.go:hover { background: #286a85; }
  .scroll { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; background: #f8fafc; color: #64748b; font-size: 12px; text-transform: uppercase; padding: 12px 16px; white-space: nowrap; }
  td { padding: 12px 16px; border-top: 1px solid #f1f5f9; vertical-align: top; }
  tr:hover td { background: #f0f9ff; }
  .empty { padding: 48px 20px; text-align: center; color: #94a3b8; }
  pre { margin: 0; padding: 18px 22px; background: #10243a; color: #bae6fd; font-size: 12px; line-height: 1.6; overflow: auto; max-height: 520px; border-radius: 0 0 12px 12px; }
  .try { margin-top: 20px; padding: 20px 22px; }
  .try h3 { margin: 0 0 12px; font-size: 16px; color: #142b43; }
  .try pre { margin-top: 14px; border-radius: 8px; }
  code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; }
</style>
</head>
<body>
<header>
  <h1>CRM<span>Flow</span> API</h1>
  <span id="status" class="pill"><span class="dot"></span><span id="statusText">Checking...</span></span>
</header>
<main>
  <div class="stats">
    <div class="card stat"><p>Response time</p><h3 id="sMs">-</h3></div>
    <div class="card stat"><p>Uptime</p><h3 id="sUp">-</h3></div>
    <div class="card stat"><p>Collections</p><h3 id="sCol">-</h3></div>
    <div class="card stat"><p>Total records</p><h3 id="sRec">-</h3></div>
  </div>

  <div class="layout">
    <div class="card list" id="list"></div>
    <div class="card">
      <div class="head">
        <h2 id="title">Select a collection</h2>
        <div>
          <input id="q" placeholder="Search records" />
          <button class="btn" id="rawBtn">Raw JSON</button>
        </div>
      </div>
      <div id="view"></div>
    </div>
  </div>

  <div class="card try">
    <h3>Try the Trend API</h3>
    <p style="margin:0 0 12px;font-size:13px;color:#64748b"><code>GET /api/trends?keyword=...</code></p>
    <input id="kw" value="sneakers" />
    <button class="btn go" id="send">Send request</button>
    <pre id="out" style="display:none"></pre>
  </div>
</main>

<script>
var names = [];
var cache = {};
var current = null;
var raw = false;

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function count(v) {
  if (Array.isArray(v)) return v.length;
  if (v && typeof v === "object") return Object.keys(v).length;
  return 0;
}
function cell(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
function fmtUp(s) {
  if (s < 60) return Math.round(s) + "s";
  if (s < 3600) return Math.floor(s / 60) + "m " + Math.round(s % 60) + "s";
  return Math.floor(s / 3600) + "h " + Math.floor((s % 3600) / 60) + "m";
}
function setStatus(ok, text) {
  var el = document.getElementById("status");
  el.className = "pill " + (ok ? "ok" : "bad");
  document.getElementById("statusText").textContent = text;
}

async function load() {
  try {
    var t0 = performance.now();
    var h = await (await fetch("/api/health", { cache: "no-store" })).json();
    var ms = Math.round(performance.now() - t0);
    var total = 0;
    names = h.collections;
    for (var i = 0; i < names.length; i++) {
      var d = await (await fetch("/api/" + names[i], { cache: "no-store" })).json();
      cache[names[i]] = d.value;
      total += count(d.value);
    }
    setStatus(true, "Server connected");
    document.getElementById("sMs").textContent = ms + " ms";
    document.getElementById("sUp").textContent = fmtUp(h.uptime || 0);
    document.getElementById("sCol").textContent = names.length;
    document.getElementById("sRec").textContent = total;
    if (!current) current = names[0];
    draw();
  } catch (e) {
    setStatus(false, "Server unreachable");
  }
}

function draw() {
  var list = document.getElementById("list");
  var html = "";
  for (var i = 0; i < names.length; i++) {
    var n = names[i];
    html += '<button class="item' + (n === current ? " on" : "") + '" data-n="' + n + '">' +
      "<span>" + n + '</span><span class="badge">' + count(cache[n]) + "</span></button>";
  }
  list.innerHTML = html;
  var btns = list.querySelectorAll(".item");
  for (var j = 0; j < btns.length; j++) {
    btns[j].onclick = function () {
      current = this.getAttribute("data-n");
      draw();
    };
  }
  drawView();
}

function drawView() {
  var v = cache[current];
  var q = document.getElementById("q").value.trim().toLowerCase();
  document.getElementById("title").textContent = "/api/" + current + "  (" + count(v) + ")";
  var view = document.getElementById("view");

  if (v === null || v === undefined) {
    view.innerHTML = '<div class="empty">Nothing saved yet. Open the CRM and add a record.</div>';
    return;
  }
  if (raw) {
    view.innerHTML = "<pre>" + esc(JSON.stringify(v, null, 2)) + "</pre>";
    return;
  }

  var rows = [];
  var cols = [];
  if (Array.isArray(v)) {
    rows = v;
    var seen = {};
    rows.forEach(function (r) {
      if (r && typeof r === "object") {
        Object.keys(r).forEach(function (k) {
          if (!seen[k]) { seen[k] = 1; cols.push(k); }
        });
      }
    });
    if (!cols.length) cols = ["value"];
  } else {
    cols = ["key", "value"];
    rows = Object.keys(v).map(function (k) { return { key: k, value: v[k] }; });
  }

  if (q) {
    rows = rows.filter(function (r) { return JSON.stringify(r).toLowerCase().indexOf(q) !== -1; });
  }
  if (!rows.length) {
    view.innerHTML = '<div class="empty">No records match.</div>';
    return;
  }

  var t = '<div class="scroll"><table><thead><tr>';
  cols.forEach(function (c) { t += "<th>" + esc(c) + "</th>"; });
  t += "</tr></thead><tbody>";
  rows.forEach(function (r) {
    t += "<tr>";
    cols.forEach(function (c) {
      var val = r && typeof r === "object" ? r[c] : r;
      t += "<td>" + esc(cell(val)) + "</td>";
    });
    t += "</tr>";
  });
  t += "</tbody></table></div>";
  view.innerHTML = t;
}

document.getElementById("q").oninput = drawView;
document.getElementById("rawBtn").onclick = function () {
  raw = !raw;
  this.textContent = raw ? "Table view" : "Raw JSON";
  drawView();
};
document.getElementById("send").onclick = async function () {
  var out = document.getElementById("out");
  var k = document.getElementById("kw").value.trim();
  out.style.display = "block";
  try {
    var r = await fetch("/api/trends?keyword=" + encodeURIComponent(k));
    out.textContent = JSON.stringify(await r.json(), null, 2);
  } catch (e) {
    out.textContent = "Could not reach the server";
  }
};

load();
setInterval(load, 5000);
</script>
</body>
</html>`;

/* ---------- app ---------- */

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.set("json spaces", 2);

app.get("/", (_req, res) => {
  res.type("html").send(PAGE);
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime(), collections: COLLECTIONS });
});

// Trend API: deterministic mock, same keyword gives the same numbers.
// Swap buildTrends() for a real provider (Google Trends, SerpAPI...) later.
function hash(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function buildTrends(keyword) {
  const k = keyword.trim();
  const variants = [k, `${k} online`, `best ${k}`, `${k} near me`, `${k} price`, `${k} reviews`];
  return variants
    .map((name) => ({
      keyword: name,
      score: 40 + (hash(name) % 56),
      growth: (hash(`${name}-growth`) % 61) - 10,
    }))
    .sort((a, b) => b.score - a.score);
}

app.get("/api/trends", (req, res) => {
  const keyword = String(req.query.keyword || "").trim();
  if (!keyword) return res.status(400).json({ error: "keyword is required" });
  if (keyword.length > 60) return res.status(400).json({ error: "keyword is too long" });
  res.json({ keyword, results: buildTrends(keyword) });
});

function checkCollection(req, res, next) {
  if (!ALLOWED.has(req.params.collection)) {
    return res.status(404).json({ error: `Unknown collection "${req.params.collection}"` });
  }
  next();
}

app.get("/api/:collection", checkCollection, (req, res) => {
  res.json({ value: db[req.params.collection] ?? null });
});

app.put("/api/:collection", checkCollection, (req, res) => {
  const { value } = req.body ?? {};
  if (typeof value !== "object" || value === null) {
    return res.status(400).json({ error: "body must be { value: <array or object> }" });
  }
  db[req.params.collection] = value;
  persist();
  res.json({ ok: true });
});

app.delete("/api/:collection", checkCollection, (req, res) => {
  delete db[req.params.collection];
  persist();
  res.json({ ok: true });
});

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`CRM backend running on http://localhost:${PORT}`);
});
