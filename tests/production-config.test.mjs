import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const endpoint = "https://klingai.com/mcp/plugin";
const configs = ["plugins/Kling AI/.mcp.json", "plugins/Kling AI/mcp.json"];
const expectedSkills = [
  "kling-ai",
  "kling-ai-generate-image",
  "kling-ai-generate-video",
  "kling-ai-generate-audio",
];

for (const path of configs) test(`${path} uses the exact regional production endpoint`, () => {
  const config = JSON.parse(readFileSync(resolve(root, path), "utf8"));
  const servers = Object.entries(config.mcpServers).filter(([name]) => /kling/i.test(name));
  assert.equal(servers.length, 1);
  assert.equal(servers[0][1].url, endpoint);
});

test("plugin manifests share matching version and valid keyword limits", () => {
  const pkg = JSON.parse(readFileSync(resolve(root, "plugins/Kling AI/package.json"), "utf8"));
  const portable = JSON.parse(readFileSync(resolve(root, "plugins/Kling AI/plugin.json"), "utf8"));
  const codex = JSON.parse(readFileSync(resolve(root, "plugins/Kling AI/.codex-plugin/plugin.json"), "utf8"));
  assert.equal(pkg.version, "1.2.0");
  assert.equal(portable.version, pkg.version);
  assert.equal(codex.version, pkg.version);
  assert.ok(portable.keywords.length <= 25);
  assert.ok(codex.keywords.length <= 25);
});

test("all four skills exist with matching frontmatter and openai.yaml", () => {
  const skillsDir = resolve(root, "plugins/Kling AI/skills");
  const actualSkills = readdirSync(skillsDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .sort();
  assert.deepEqual(actualSkills, [...expectedSkills].sort());
  for (const name of expectedSkills) {
    const skillPath = join(skillsDir, name, "SKILL.md");
    const agentPath = join(skillsDir, name, "agents/openai.yaml");
    assert.ok(existsSync(skillPath), `Missing SKILL.md for ${name}`);
    assert.ok(existsSync(agentPath), `Missing agents/openai.yaml for ${name}`);
    const content = readFileSync(skillPath, "utf8");
    const match = content.match(/^---\n[\s\S]*?^name:\s*(.+)\s*$/m);
    assert.ok(match, `Missing frontmatter name in ${name}/SKILL.md`);
    assert.equal(match[1].trim(), name);
  }
});

function collectMarkdownFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectMarkdownFiles(full));
    else if (entry.name.endsWith(".md")) results.push(full);
  }
  return results;
}

test("all internal markdown links across all four skills resolve", () => {
  const skillsDir = resolve(root, "plugins/Kling AI/skills");
  for (const filePath of collectMarkdownFiles(skillsDir)) {
    const content = readFileSync(filePath, "utf8");
    for (const [, target] of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
      if (/^[a-z][a-z\d+.-]*:/i.test(target)) continue;
      const [file, anchor] = target.split("#");
      const destination = file ? resolve(dirname(filePath), file) : filePath;
      assert.ok(existsSync(destination), `Missing link target ${target} from ${filePath}`);
      if (anchor) {
        const headings = [...readFileSync(destination, "utf8").matchAll(/^#{1,6} (.+)$/gm)]
          .map(([, title]) => title.toLowerCase().replace(/[^\w\u4e00-\u9fff -]/g, "").replace(/ /g, "-"));
        assert.ok(headings.includes(anchor), `Missing section anchor ${target} from ${filePath}`);
      }
    }
  }
});
