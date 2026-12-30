# Installation Guide

GIF Studio runs 100% offline on Linux, macOS, and Windows (WSL2 or native Node.js).

---

## 1. Prerequisites

| Dependency | Minimum Version | Purpose |
| :--- | :--- | :--- |
| **Node.js** | `18.0+` (LTS recommended) | Runs `render-gif.js` and the local preview server |
| **FFmpeg** | `5.0+` (compiled with `libwebp`) | 2-pass `palettegen`/`paletteuse` GIF and `libwebp_anim` encoding |
| **Chromium / Google Chrome** | Any modern build | Deterministic headless Canvas / SVG / WebGL frame capture |

### Ubuntu / Debian Linux
```bash
sudo apt update
sudo apt install -y nodejs npm ffmpeg chromium-browser
```
*(On newer Debian/Ubuntu releases, the Chromium package may be named `chromium` instead of `chromium-browser`.)*

### macOS (Homebrew)
```bash
brew install node ffmpeg
brew install --cask google-chrome
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

### Windows (WSL2 Recommended)
1. Install Ubuntu under WSL2 and follow the **Ubuntu / Debian** steps above.
2. *(Native Windows PowerShell)* Install Node.js LTS, FFmpeg (via `winget install Gyan.FFmpeg`), and Google Chrome, then set:
   ```powershell
   $env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
   ```

---

## 2. Clone & Install

```bash
git clone <your-repo-url> gif-studio
cd gif-studio
npm install
```

Verify your environment:
```bash
node -v
ffmpeg -version | head -n 1
ffmpeg -v error -encoders | grep -i libwebp
```

---

## 3. Smoke-Test Your Installation

1. **Test Interactive Scrubber Preview:**
   ```bash
   npm run preview
   ```
   Open `http://localhost:8000/preview.html?job=demo-pulse` in your browser.

2. **Test 2-Pass Palette GIF Export:**
   ```bash
   npm run demo
   ```
   Produces `output/demo-pulse.gif` (`600×600`, 20 fps, 60 frames).

3. **Test Transparent Animated WebP Sticker Export:**
   ```bash
   npm run demo:sticker
   ```
   Produces `output/demo-pulse-sticker.webp` (`512×512`, transparent alpha).

---

## 4. Custom Browser Path

`render-gif.js` automatically checks:
1. `process.env.CHROME_PATH`
2. `/usr/bin/chromium`
3. `/usr/bin/chromium-browser`
4. `/usr/bin/google-chrome`
5. `/usr/bin/google-chrome-stable`

If your browser lives elsewhere, export `CHROME_PATH` before rendering:
```bash
export CHROME_PATH="/path/to/chrome"
node render-gif.js jobs/demo-pulse/demo-pulse.html
```

---

## 5. Troubleshooting

- **`Could not find Chrome/Chromium executable`**: Set `CHROME_PATH` to your Chrome/Chromium binary.
- **`Unknown encoder 'libwebp_anim'`**: Upgrade FFmpeg to a build compiled with `--enable-libwebp` (standard on Ubuntu `ffmpeg` and Homebrew `ffmpeg`).
- **Fonts look different on a headless Linux server**: Install Noto / Inter fonts (`sudo apt install -y fonts-noto fonts-noto-core fonts-inter`) so Canvas text renders identically everywhere.
- **GIF file size too large**: Try `--fps=15`, `--colors=128` (or `64`), smaller `--size=480x480`, or `--format=webp` for drastically smaller animated stickers.
- **Running inside Docker / Linux containers**: `render-gif.js` already passes `--no-sandbox` and `--disable-dev-shm-usage` to Chromium.
