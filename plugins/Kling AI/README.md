# Kling AI

Generate images, edit reference images, and create videos and audio with Kling AI in ChatGPT and Codex. Describe what you want to make, add reference media when needed, and check your credit balance and generation progress from the same chat.

## Capabilities

- 可灵音频 1.0 可生成对白、音效与音乐。支持编辑的专业模式作品可继续修改，也可下载 MP3 或 WAV 四轨压缩包。具体能力以连接账号为准。

- **[Kling Image 4.0](https://kling.ai/quickstart/kling-image-4-user-guide)** generates images from text, edits reference images, and creates connected image series, with native resolution up to 8K. Check the connected account for available resolutions and series lengths; limits in the plugin can differ from those on the website.
- **Kling 4.0** supports text-to-video, image-to-video with first, last, and intermediate keyframes, and Omni-Ref (全能参考) with images, video, audio, and Elements. It produces 3–30 second videos at 720p. Eligible accounts can request 1080p or 4K with optional HDR when supported by the connected model.
- **Kling 4.0 Flash** is optimized for speed. It supports text-to-video, a single first-frame image, and Omni-Ref with images, video, and Elements. It produces 3–20 second videos at 720p.
- Both Omni-Ref models support smart shot splitting. Choose either synchronized sound generation or source-video sound retention. Check the connected account for available models and settings.
- Upload reference images, videos, and audio; save and reuse subjects as Elements; and browse saved motions.
- Check account credits and generation progress. When the app supports the interactive result view, it shows progress and completed media there; otherwise, the assistant provides a result link.

## Connect your account

1. Open the installed Kling AI plugin's details in ChatGPT or Codex and make sure it is enabled.
2. Follow the account-connection prompt. Sign in on the Kling AI page, review and approve the requested access, then return to the chat. The controls and their labels depend on the app and language.
3. Ask the assistant to check the connection and credit balance without generating anything. It should verify the connection before checking your credits.
4. After the check succeeds, continue your original request. If a new chat is required to load the tools, the assistant should explain why and provide the request to copy into it.

Installing the plugin or selecting a skill does not connect your Kling AI account. Keep passwords and other credentials on the sign-in page; do not paste them into chat. For missing tools, expired authorization, or failed sign-in, follow [connection troubleshooting](<skills/kling-ai/references/troubleshooting.md>).

## Skills

The plugin includes four coordinated skills under `skills/`:

- [Kling AI](<skills/kling-ai/SKILL.md>) (`kling-ai`) — core router, account connection, credit checks, uploads, Elements, saved motions, and task status.
- [Kling AI Image](<skills/kling-ai-generate-image/SKILL.md>) (`kling-ai-generate-image`) — image prompt construction, editing, and connected image series.
- [Kling AI Video](<skills/kling-ai-generate-video/SKILL.md>) (`kling-ai-generate-video`) — shot planning, Omni-Ref, HDR video, keyframes, and motion control.
- [Kling AI Audio](<skills/kling-ai-generate-audio/SKILL.md>) (`kling-ai-generate-audio`) — Kling Audio 1.0 generation and editing, voice library, and MP3/WAV stem downloads.

Select Kling AI (or a specialized skill) from the plugin or skill controls available in your app, or ask to use Kling AI in your request.

## What to expect

Generation uses Kling AI credits. The assistant checks the account connection and available models, summarizes the planned result, and submits the generation when the request and required inputs are clear. A request for ideas, a credit check, or an upload alone does not start generation.

Each requested generation is submitted once. A failure, timeout, or uncertain response requires your approval before another submission. For a task already in progress, the assistant checks its status rather than creating a replacement.

## Examples

**可灵音频 1.0**

> 为这段普通话旁白写音频提示词：“夜市刚刚开张。”加入轻微的雨声和远处的人群声，只要提示词。

Read-only account check:

> Check my Kling AI connection and credit balance. Do not generate anything.

**可灵图片 4.0 连续组图**

> 使用可灵图片 4.0 一次生成 3 张连续组图：同一只身穿复古宇航服的小熊猫依次从空间站出舱、掠过舷窗、转身望向蓝色地球。

**可灵 4.5 Preview 文生视频（有效会员）**

> 使用可灵 4.5 Preview 生成一段 30 秒、1080p 电影感视频：机甲战士从高空重砸地面，冲击波瞬间震开碎石与尘雾，镜头快速推近，充满力量感。

可灵 4.5 Preview（及 480p 样片转 1080p 正片 `draft_to_final_video`）仅对有效可灵会员开放（且须在实时 `who_am_i` 中可见）。若当前账号为非会员或实时 `who_am_i` 未返回该模型，不得静默替换模型或盲目提交，须在提交前说明会员要求并提供两种方案供用户选择：（1）前往可灵官网会员页 `https://klingai.com/app/membership/membership-plan?r=26` 开通/升级会员后继续；（2）确认降级改用当前账号实时 `who_am_i` 中可用的模型（如可灵 4.0 `kling-video-v4_0` 最高 30 秒/1080p，或可灵 4.0 Flash `kling-video-v4_0_flash` 最高 20 秒/720p）。

**可灵 4.0 HDR 视频**

> 使用可灵 4.0 生成一段 5 秒的 1080p HDR 视频。阳光穿过云层落在海面上，镜头保持静止，光影随海浪流动。

**可灵 4.0 Flash 首帧图生视频**

> 使用可灵 4.0 Flash，把我提供的运动鞋商品图作为首帧，生成一段 20 秒、720p 的视频。镜头缓慢绕过鞋身，最后停在鞋面细节上。

**动作库与动作控制**

> 使用可灵 AI 查看动作库并预览已保存的动作。等我选定后，用可用的动作控制模型将该动作应用到我提供的主体图片，生成视频。

**可复用主体**

> 使用可灵 AI 将我提供的角色正面图和侧面图保存为我的第一个可复用主体，命名为「小白」，方便后续创作时保持角色一致。

Task query:

> Check the status of task <task ID>. Do not start a new generation.

## Connection details for maintainers

The portable entry uses `plugin.json` and `mcp.json`; the Codex compatibility entry uses `.codex-plugin/plugin.json` and `.mcp.json`. Both use the same China endpoint, `https://klingai.com/mcp/plugin`, with the server key `kling-ai`. The current app manages OAuth. The native configuration requests these scopes:

```text
generation.create
generation.read
account.credit.read
```

The remote service supplies the tool list and model definitions. Use `who_am_i` to verify authorization and discover supported models and settings; use `query_membership_and_credits` for the credit balance. For video requests, discover `omni_ref_video` and select a compatible model returned for the account. A named model in an example is not proof of access.

For desktop compatibility, keep the portable server configuration limited to the existing transport fields. Some desktop versions reject server-level `extensions` in `mcp.json` with `unknown field extensions, expected url or headers`. OAuth remains managed by the host; native requested scopes remain in `.mcp.json`.

Missing tools require checking discovery, plugin enablement, and connection state. They are not proof that the account is connected or disconnected. Do not register a duplicate server to work around a connection error.

## Validation

Check JSON/YAML syntax, matching metadata in both manifests, the endpoint, local references, and skill declarations. No validation script or automated test suite is bundled. Static checks do not verify authorization or generation access; test the connection in the intended app with a read-only account check before any requested generation.

## License

The manifests declare MIT. This repository does not currently include a LICENSE file. Kling AI and related marks belong to their respective owners.
