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
  assert.equal(pkg.version, "1.3.3");
  assert.equal(portable.version, pkg.version);
  assert.equal(codex.version, pkg.version);
  assert.ok(portable.keywords.length <= 25);
  assert.ok(codex.keywords.length <= 25);
});

test("portable plugin includes complete review cases for its single MCP server", () => {
  const plugin = JSON.parse(readFileSync(resolve(root, "plugins/Kling AI/plugin.json"), "utf8"));
  const mcp = JSON.parse(readFileSync(resolve(root, "plugins/Kling AI/mcp.json"), "utf8"));
  assert.equal(Object.keys(mcp.mcpServers).length, 1);
  const { positive, negative } = plugin.extensions["com.openai"].review.test_cases;
  assert.equal(positive.length, 5);
  assert.equal(negative.length, 3);
  for (const item of [...positive, ...negative]) {
    assert.ok(item.description.trim());
    assert.ok(item.prompt.trim());
  }
  for (const item of positive) {
    assert.ok(item.tools_triggered.trim());
    assert.ok(item.expected_behavior.trim());
  }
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

test("audio and core skills document host namespace truncation fallback when who_am_i is omitted", () => {
  const audioSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-audio/SKILL.md"), "utf8");
  const audioRef = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-audio/references/audio-workflows.md"), "utf8");
  const coreSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/SKILL.md"), "utf8");
  const troubleshooting = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/references/troubleshooting.md"), "utf8");
  const contract = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/references/mcp-contract.md"), "utf8");

  for (const doc of [audioSkill, audioRef]) {
    assert.match(doc, /query_membership_and_credits/);
    assert.match(doc, /model:\s*"kling-audio-v1_0"/);
    assert.match(doc, /truncat|截断/i);
  }
  for (const doc of [coreSkill, troubleshooting, contract]) {
    assert.match(doc, /kling-audio-v1_0/);
    assert.match(doc, /truncat|截断/i);
  }
});

test("image and video quality defaults lock unrequested resolution to 2k and 1080p without 4k auto-escalation", () => {
  const imageSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-image/SKILL.md"), "utf8");
  const videoSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-video/SKILL.md"), "utf8");
  assert.match(imageSkill, /`2k`/);
  assert.doesNotMatch(imageSkill, /4k`?\s+for\s+commercial|商业.*选\s*`?4k/i);
  assert.match(videoSkill, /`1080p`/);
  assert.doesNotMatch(videoSkill, /on\s+commercial,\s+large-screen|商业、大屏或后期场景可选\s*`?4k/i);
});

test("video and core skills document Kling 4.5 Preview defaults, member gating, draft_to_final_video, sampleInfo, and omni_ref_video editing rules", () => {
  const coreSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/SKILL.md"), "utf8");
  const videoSkill = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-video/SKILL.md"), "utf8");
  const omniVideo = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai-generate-video/references/omni-video.md"), "utf8");
  const contract = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/references/mcp-contract.md"), "utf8");
  const workflows = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/references/tool-workflows.md"), "utf8");
  const troubleshooting = readFileSync(resolve(root, "plugins/Kling AI/skills/kling-ai/references/troubleshooting.md"), "utf8");

  for (const doc of [coreSkill, videoSkill, omniVideo]) {
    assert.match(doc, /kling-video-v4_5_preview/);
    assert.match(doc, /30s/);
    assert.match(doc, /1080p/);
    assert.match(doc, /AUTH\.MembershipNeed/);
    assert.match(doc, /draft_to_final_video/);
    assert.match(doc, /https:\/\/klingai\.com\/app\/membership\/membership-plan\?r=26/);
    assert.match(doc, /Option 1|选项一/);
    assert.match(doc, /Option 2|选项二/);
    assert.doesNotMatch(doc, /https?:\/\/kling\.ai\b/);
    assert.doesNotMatch(doc, /remain visible in (?:`who_am_i`|discovery).*for non-members|are visible in `who_am_i`.*for non-members|在非会员的\s*`who_am_i`.*中可见/i);
  }
  for (const doc of [videoSkill, omniVideo, contract]) {
    assert.match(doc, /source_work/);
    assert.match(doc, /workRef/);
    assert.match(doc, /canUpscaleFinal/);
    assert.match(doc, /sampleInfo/);
    assert.match(doc, /first_image/);
    assert.match(doc, /700/);
  }
  assert.match(workflows, /draft_to_final_video/);
  assert.match(workflows, /expireTip/);
  assert.match(troubleshooting, /AUTH\.MembershipNeed/);
  assert.match(troubleshooting, /https:\/\/klingai\.com\/app\/membership\/membership-plan\?r=26/);
  assert.doesNotMatch(troubleshooting, /https?:\/\/kling\.ai\b/);
  assert.doesNotMatch(troubleshooting, /remain visible in `who_am_i`.*for non-members/i);
});
