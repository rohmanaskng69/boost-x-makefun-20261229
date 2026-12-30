// Boost X daily entry, 2026-12-29 edition (boost-x-daily-20261229-2000).
// Four quote posts on X are the actual entry. This small program is the
// courier: it reads POSTS.json, sanity-checks the list, and writes the
// same bytes into the harness output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

function extractPosts(value: unknown): string[] {
  if (value === null || typeof value !== "object" || !("posts" in value)) {
    throw new Error('POSTS.json must be an object with a "posts" list');
  }
  const list = (value as { posts: unknown }).posts;
  if (!Array.isArray(list) || list.length < 1 || list.length > 4) {
    throw new Error("POSTS.json must name between 1 and 4 posts");
  }
  return list.map((item) => {
    if (typeof item !== "string") {
      throw new Error("every post address must be a string");
    }
    return item;
  });
}

const posts = extractPosts(data);

// Each address must be a real X status URL, and no post may repeat:
// the brief wants one of our posts per different make.fun pool post.
const statusPattern =
  /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (!statusPattern.test(post)) {
    throw new Error(`not an X post address: ${post}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
console.log(`boost-x: handed in ${posts.length} post address(es)`);
