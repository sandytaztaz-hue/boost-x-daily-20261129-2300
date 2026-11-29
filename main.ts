// Boost make.fun's newest posts on X — entry program (boost-x-daily-20261129-2300).
//
// Reads POSTS.json from this repository's root, checks it names 1 to 4
// of the entrant's own posts on X, and copies it byte-for-byte into the
// output directory. It uses only the Node.js standard library, needs no
// network, prints nothing on success, and exits 0. Running it twice
// writes the same bytes both times.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const postsPath = join(root, "POSTS.json");

let raw;
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  console.error("POSTS.json could not be read");
  process.exit(1);
}

let data;
try {
  data = JSON.parse(raw);
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}
const posts =
  data !== null && typeof data === "object" && Array.isArray(data.posts)
    ? data.posts
    : null;
if (posts === null || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must hold { posts: [1..4 X post addresses] }");
  process.exit(1);
}

const addressPattern =
  /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
const allAddresses = posts.every(
  (u) => typeof u === "string" && addressPattern.test(u),
);
if (!allAddresses) {
  console.error(
    "every post must be an https://x.com/<handle>/status/<id> address",
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(root, "output");
mkdirSync(outDir, { recursive: true });
copyFileSync(postsPath, join(outDir, "POSTS.json"));
