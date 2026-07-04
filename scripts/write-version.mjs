import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.join(projectRoot, "public");
const versionPath = path.join(publicDir, "version.json");

function gitValue(args) {
  try {
    return execFileSync("git", args, {
      cwd: projectRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch {
    return "";
  }
}

const commit = process.env.CF_PAGES_COMMIT_SHA || gitValue(["rev-parse", "HEAD"]) || "local";
const branch = process.env.CF_PAGES_BRANCH || gitValue(["branch", "--show-current"]) || "local";
const createdAt = new Date().toISOString();

const version = {
  app: "AllMoney Public",
  buildId: `${commit.slice(0, 12)}-${Date.parse(createdAt)}`,
  commit,
  shortCommit: commit.slice(0, 7),
  branch,
  createdAt,
  source: process.env.CF_PAGES ? "cloudflare-pages" : "local-build"
};

await mkdir(publicDir, { recursive: true });
await writeFile(versionPath, `${JSON.stringify(version, null, 2)}\n`, "utf8");
console.log(`wrote public/version.json ${version.buildId}`);
