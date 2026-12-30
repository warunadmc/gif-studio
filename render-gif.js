#!/usr/bin/env node
// gif-studio/render-gif.js — Offline Headless Chromium -> 2-Pass FFmpeg GIF & Animated WebP Renderer
//
// Usage:
//   node gif-studio/render-gif.js gif-studio/jobs/<name>/<name>.html [output.gif|output.webp]
//     [--size=WxH] [--preset=square|sticker|wide|teaser|portrait]
//     [--fps=20] [--start=0] [--end=DURATION] [--dur=SECONDS]
//     [--transparent] [--format=gif|webp] [--colors=256]
//     [--dither=sierra2_4a|bayer|floyd_steinberg|none] [--loop=0] [--quality=85] [--workers=1] [--subs=on|off]

const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

// -------------------- Presets --------------------
const PRESETS = {
  square:   { width: 600, height: 600, fps: 20 },
  sticker:  { width: 512, height: 512, fps: 20, transparent: true },
  wide:     { width: 800, height: 450, fps: 16 },
  teaser:   { width: 720, height: 405, fps: 15 },
  portrait: { width: 540, height: 960, fps: 15 },
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".glb": "model/gltf-binary",
  ".wasm": "application/wasm",
};

// -------------------- CLI Arguments --------------------
const args = process.argv.slice(2);
let htmlArg = "";
let outArg = "";
let presetName = "";
let sizeArg = "";
let fpsArg = null;
let startArg = 0;
let endArg = null;
let durArg = null;
let transparentFlag = null;
let formatArg = "";
let colors = 256;
let dither = "sierra2_4a";
let loopCount = 0;
let quality = 85;
let workers = 1;
let subsMode = "";

for (const arg of args) {
  if (arg === "--help" || arg === "-h") {
    printUsage();
    process.exit(0);
  } else if (arg.startsWith("--preset=")) {
    presetName = arg.slice("--preset=".length).trim().toLowerCase();
  } else if (arg.startsWith("--size=")) {
    sizeArg = arg.slice("--size=".length).trim().toLowerCase();
  } else if (arg.startsWith("--fps=")) {
    fpsArg = Math.max(1, Math.min(60, Number(arg.slice("--fps=".length)) || 18));
  } else if (arg.startsWith("--start=")) {
    startArg = Math.max(0, Number(arg.slice("--start=".length)) || 0);
  } else if (arg.startsWith("--end=")) {
    endArg = Number(arg.slice("--end=".length));
  } else if (arg.startsWith("--dur=")) {
    durArg = Number(arg.slice("--dur=".length));
  } else if (arg === "--transparent") {
    transparentFlag = true;
  } else if (arg === "--opaque") {
    transparentFlag = false;
  } else if (arg.startsWith("--format=")) {
    formatArg = arg.slice("--format=".length).trim().toLowerCase();
  } else if (arg.startsWith("--colors=")) {
    colors = Math.max(16, Math.min(256, Number(arg.slice("--colors=".length)) || 256));
  } else if (arg.startsWith("--dither=")) {
    dither = arg.slice("--dither=".length).trim();
  } else if (arg.startsWith("--loop=")) {
    loopCount = Math.max(0, Number(arg.slice("--loop=".length)) || 0);
  } else if (arg.startsWith("--quality=")) {
    quality = Math.max(10, Math.min(100, Number(arg.slice("--quality=".length)) || 85));
  } else if (arg.startsWith("--workers=")) {
    workers = Math.max(1, Math.min(8, Number(arg.slice("--workers=".length)) || 1));
  } else if (arg.startsWith("--subs=")) {
    subsMode = arg.slice("--subs=".length).trim();
  } else if (!htmlArg) {
    htmlArg = arg;
  } else if (!outArg) {
    outArg = arg;
  }
}

function printUsage() {
  console.log(`
GIF Studio Renderer (Offline Headless Chromium -> FFmpeg 2-Pass Palette GIF / Animated WebP)

Usage:
  node render-gif.js <scene.html> [output.gif|output.webp] [options]

Options:
  --preset=square|sticker|wide|teaser|portrait   Built-in size/FPS preset
  --size=WxH                                     Custom dimensions (e.g. --size=600x600)
  --fps=N                                        Frames per second (default: scene FPS or 18)
  --start=S                                      Start time in seconds (default: 0)
  --end=E                                        End time in seconds (default: window.DURATION)
  --dur=D                                        Duration in seconds (overrides --end)
  --transparent                                  Preserve alpha transparency (stickers/overlays)
  --format=gif|webp                              Output format (auto-detected from output path)
  --colors=N                                     Palette size for GIF, 16..256 (default: 256)
  --dither=sierra2_4a|bayer|floyd_steinberg|none Dithering algorithm (default: sierra2_4a)
  --loop=N                                       0 = infinite loop (default), 1 = play once
  --quality=N                                    WebP quality 10..100 (default: 85)
  --workers=N                                    Parallel Chromium workers, 1..8 (default: 1)
  --subs=on|off                                  Pass subtitle flag when clipping video episodes
`);
}

if (!htmlArg) {
  printUsage();
  process.exit(1);
}

const htmlPath = path.resolve(htmlArg);
if (!fs.existsSync(htmlPath)) {
  console.error(`[gif] File not found: ${htmlPath}`);
  process.exit(1);
}

const preset = presetName ? PRESETS[presetName] : null;
if (presetName && !preset) {
  console.error(`[gif] Unknown preset "${presetName}". Valid: ${Object.keys(PRESETS).join(", ")}`);
  process.exit(1);
}

let reqW = preset ? preset.width : null;
let reqH = preset ? preset.height : null;
if (sizeArg) {
  const m = sizeArg.match(/^(\d+)x(\d+)$/);
  if (!m) {
    console.error(`[gif] Invalid --size="${sizeArg}". Use WxH, e.g. --size=512x512.`);
    process.exit(1);
  }
  reqW = Number(m[1]);
  reqH = Number(m[2]);
}

const format = formatArg || (outArg && /\.webp$/i.test(outArg) ? "webp" : "gif");
if (format !== "gif" && format !== "webp") {
  console.error(`[gif] Unsupported --format="${format}". Use gif or webp.`);
  process.exit(1);
}

const studioDir = __dirname;
const baseName = path.basename(htmlPath, path.extname(htmlPath));
const defaultOutDir = path.join(studioDir, "output");
const outPath = path.resolve(
  outArg || path.join(defaultOutDir, `${baseName}.${format}`)
);
fs.mkdirSync(path.dirname(outPath), { recursive: true });

// -------------------- Helpers --------------------
function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Could not find Chrome/Chromium executable. Set CHROME_PATH=/path/to/chrome.");
}

function runFfmpeg(ffArgs) {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", ffArgs, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d) => { stderr += d.toString(); });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}\n${stderr.slice(-1200)}`));
    });
  });
}

// Serve strictly from gif-studio/ when the scene lives inside gif-studio/ (standalone-safe).
// Falls back to parent directory only when clipping an external HTML scene (e.g. ../jobs/<ep>/).
function resolveServeRoot(targetHtml) {
  if (targetHtml.startsWith(studioDir + path.sep)) return studioDir;
  const parentOfStudio = path.resolve(studioDir, "..");
  if (targetHtml.startsWith(parentOfStudio + path.sep)) return parentOfStudio;
  return path.dirname(targetHtml);
}

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
    if (cleanUrl === "/favicon.ico") { res.writeHead(204); res.end(); return; }
    const rel = cleanUrl.replace(/^\/+/, "");
    const filePath = path.resolve(rootDir, rel);
    if (!filePath.startsWith(rootDir)) { res.writeHead(403); res.end(); return; }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end("Not found");
    }
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

// -------------------- Main Pipeline --------------------
(async () => {
  const puppeteer = require("puppeteer-core");
  const executablePath = findBrowserExecutable();
  const serveRoot = resolveServeRoot(htmlPath);
  const relHtml = path.relative(serveRoot, htmlPath).split(path.sep).join("/");
  const { server, port } = await startStaticServer(serveRoot);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gif-studio-"));
  const launchArgs = [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu-sandbox",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ];
  let browser = null;
  const workerBrowsers = [];

  try {
    // Build initial query string
    const q = new URLSearchParams();
    if (reqW && reqH) {
      q.set("w", String(reqW));
      q.set("h", String(reqH));
      // If clipping a video episode that checks ?output=mobile for portrait
      if (reqH > reqW) q.set("output", "mobile");
    }
    const wantTransparentInitial = transparentFlag !== null
      ? transparentFlag
      : Boolean(preset && preset.transparent);
    if (wantTransparentInitial) q.set("transparent", "1");
    if (subsMode) q.set("subs", subsMode);

    const url = `http://127.0.0.1:${port}/${relHtml}${q.toString() ? "?" + q.toString() : ""}`;
    console.log(`[gif] Browser: ${executablePath}`);
    console.log(`[gif] Loading: ${relHtml}`);

    browser = await puppeteer.launch({ executablePath, headless: "new", args: launchArgs });

    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error("[pageerror]", e.message));
    page.on("console", (m) => { if (m.type() === "error") console.error("[console.error]", m.text()); });

    // Set initial viewport before navigation
    await page.setViewport({ width: reqW || 800, height: reqH || 800, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "networkidle0" });

    // Wait for fonts & any async 3D avatars
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      if (window.ROCKETBOX && typeof window.ROCKETBOX.ready === "function") await window.ROCKETBOX.ready();
    });

    // Read scene metadata
    const meta = await page.evaluate(() => {
      const c = document.querySelector("canvas");
      const gc = window.GIF_CONFIG || {};
      return {
        hasSeek: typeof window.seek === "function",
        duration: Number(window.DURATION) || Number(gc.duration) || 0,
        canvasW: c ? c.width : 0,
        canvasH: c ? c.height : 0,
        cfgW: Number(gc.width) || 0,
        cfgH: Number(gc.height) || 0,
        cfgFps: Number(gc.fps) || 0,
        cfgTransparent: Boolean(gc.transparent),
      };
    });

    if (!meta.hasSeek) {
      throw new Error("Target HTML must define window.seek(t).");
    }

    // Resolve final dimensions, FPS, transparency, and time window
    const srcW = meta.canvasW || meta.cfgW || 600;
    const srcH = meta.canvasH || meta.cfgH || 600;
    const outW = reqW || srcW;
    const outH = reqH || srcH;
    const fps = fpsArg || (preset && preset.fps) || meta.cfgFps || 18;
    const transparent = transparentFlag !== null
      ? transparentFlag
      : (preset && preset.transparent !== undefined ? preset.transparent : meta.cfgTransparent);

    // Match viewport to canvas native aspect so screenshot captures full crisp canvas
    await page.setViewport({ width: srcW, height: srcH, deviceScaleFactor: 1 });
    if (transparent) {
      await page.evaluate(() => {
        document.documentElement.style.background = "transparent";
        document.body.style.background = "transparent";
      });
    }

    const totalSceneDur = meta.duration || 3.0;
    const tStart = Math.min(totalSceneDur, startArg);
    const tEnd = durArg != null
      ? Math.min(totalSceneDur, tStart + durArg)
      : (endArg != null ? Math.min(totalSceneDur, endArg) : totalSceneDur);
    const clipDur = Math.max(0.1, tEnd - tStart);
    const totalFrames = Math.max(2, Math.round(clipDur * fps));

    const workerCount = Math.min(workers, Math.max(1, Math.floor(totalFrames / 4)));
    console.log(
      `[gif] Output: ${outW}x${outH} @ ${fps}fps | ${clipDur.toFixed(2)}s (${totalFrames} frames) | format=${format} | transparent=${transparent} | workers=${workerCount}`
    );

    // Spawn additional parallel Chromium workers when --workers > 1
    const workerPages = [page];
    if (workerCount > 1) {
      const extra = await Promise.all(
        Array.from({ length: workerCount - 1 }, async () => {
          const wb = await puppeteer.launch({ executablePath, headless: "new", args: launchArgs });
          workerBrowsers.push(wb);
          const wp = await wb.newPage();
          wp.on("pageerror", (e) => console.error("[worker pageerror]", e.message));
          await wp.setViewport({ width: srcW, height: srcH, deviceScaleFactor: 1 });
          await wp.goto(url, { waitUntil: "networkidle0" });
          await wp.evaluate(async (isTr) => {
            if (document.fonts && document.fonts.ready) await document.fonts.ready;
            if (window.ROCKETBOX && typeof window.ROCKETBOX.ready === "function") await window.ROCKETBOX.ready();
            if (isTr) {
              document.documentElement.style.background = "transparent";
              document.body.style.background = "transparent";
            }
          }, transparent);
          return wp;
        })
      );
      workerPages.push(...extra);
    }

    // Dynamic work-stealing frame capture across all workers (lossless PNGs, no duplicate end frame)
    let nextFrame = 0;
    let doneFrames = 0;
    const reportStep = Math.max(1, Math.floor(totalFrames / 10));

    await Promise.all(
      workerPages.map(async (wp) => {
        const canvasHandle = await wp.$("canvas");
        while (true) {
          const i = nextFrame++;
          if (i >= totalFrames) break;
          const t = tStart + i / fps;
          await wp.evaluate((time) => window.seek(time), t);
          const framePath = path.join(tmpDir, `frame_${String(i).padStart(5, "0")}.png`);
          if (canvasHandle) {
            await canvasHandle.screenshot({ path: framePath, type: "png", omitBackground: transparent });
          } else {
            await wp.screenshot({ path: framePath, type: "png", omitBackground: transparent });
          }
          doneFrames++;
          if (doneFrames % reportStep === 0 || doneFrames === totalFrames) {
            const pct = Math.round((doneFrames / totalFrames) * 100);
            process.stdout.write(`\r[gif] Captured ${doneFrames}/${totalFrames} frames (${pct}%)`);
          }
        }
      })
    );
    process.stdout.write("\n");

    const inputPattern = path.join(tmpDir, "frame_%05d.png");
    const scaleFilter = `scale=${outW}:${outH}:flags=lanczos`;

    if (format === "webp") {
      console.log(`[gif] Encoding animated WebP -> ${outPath}`);
      await runFfmpeg([
        "-y",
        "-framerate", String(fps),
        "-i", inputPattern,
        "-vf", scaleFilter,
        "-c:v", "libwebp_anim",
        "-lossless", "0",
        "-q:v", String(quality),
        "-compression_level", "6",
        "-preset", "default",
        "-loop", String(loopCount),
        "-an",
        outPath,
      ]);
    } else {
      const palettePath = path.join(tmpDir, "palette.png");
      const reserveTr = transparent ? "1" : "0";
      const statsMode = transparent ? "single" : "diff";

      console.log(`[gif] Pass 1/2: Generating ${colors}-color optimal palette...`);
      await runFfmpeg([
        "-y",
        "-framerate", String(fps),
        "-i", inputPattern,
        "-vf", `${scaleFilter},palettegen=max_colors=${colors}:stats_mode=${statsMode}:reserve_transparent=${reserveTr}`,
        palettePath,
      ]);

      console.log(`[gif] Pass 2/2: Encoding crisp GIF (${dither}) -> ${outPath}`);
      const ditherPart = dither === "none" ? "dither=none" : `dither=${dither}`;
      const alphaPart = transparent ? ":alpha_threshold=128" : "";
      await runFfmpeg([
        "-y",
        "-framerate", String(fps),
        "-i", inputPattern,
        "-i", palettePath,
        "-lavfi", `${scaleFilter}[x];[x][1:v]paletteuse=${ditherPart}:diff_mode=rectangle${alphaPart}`,
        "-loop", String(loopCount),
        outPath,
      ]);
    }

    const bytes = fs.statSync(outPath).size;
    const sizeStr = bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`;
    console.log(`[gif] Done! ${outPath} (${sizeStr})`);
  } finally {
    await Promise.all(workerBrowsers.map((wb) => wb.close().catch(() => {})));
    if (browser) await browser.close().catch(() => {});
    server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error("[gif] Error:", err.message || err);
  process.exit(1);
});

