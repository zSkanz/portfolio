/**
 * Renders resume/skanz-resume.html to public/skanz-resume.pdf.
 *
 *   node resume/build.mjs
 *
 * Uses the Chrome or Edge already installed on the machine, so there is no
 * dependency to install. Edit the HTML, run this, and the portfolio's
 * "Download Resume" button serves the new file.
 */

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const INPUT = path.join(root, "resume", "skanz-resume.html");
const OUTPUT = path.join(root, "public", "skanz-resume.pdf");

/** Usual install locations, newest-first, across Windows, macOS and Linux. */
const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

function findBrowser() {
  const hit = CANDIDATES.find((p) => existsSync(p));
  if (!hit) {
    throw new Error(
      "No Chrome or Edge found. Install one, or set CHROME_PATH to its executable.",
    );
  }
  return hit;
}

const browser = findBrowser();
await mkdir(path.dirname(OUTPUT), { recursive: true });

await run(browser, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  // Strips the browser's own date/URL header and footer from the page.
  "--no-pdf-header-footer",
  // Gives the webfonts time to arrive before the page is captured.
  "--virtual-time-budget=10000",
  `--print-to-pdf=${OUTPUT}`,
  pathToFileURL(INPUT).href,
]);

console.log(`Built ${path.relative(root, OUTPUT)} using ${path.basename(browser)}`);
