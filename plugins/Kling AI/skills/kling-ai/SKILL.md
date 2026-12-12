---
name: kling-ai
description: 在 ChatGPT 和 Codex 中使用可灵 AI 写提示词和分镜、准备生成参数或创作图片、视频和音频。适用于对白、旁白、音效、配乐、音色、分轨下载、HDR 视频、全能参考、关键帧、动作控制、主体库、素材上传、任务进度、灵感值和账号连接。
---

# Kling AI

Use the remote MCP server bundled with this plugin: `https://klingai.com/mcp/plugin`. This is the China endpoint. Keep the same endpoint for account switching; do not register a duplicate server or require a local MCP server.

## Request routing

First check submission state. Query a known `generationId` on its original connection and pause an attempted submission with no confirmed ID. Continue an active `direct`, `bundled`, or `remote` route with its existing package version and stage. Direct execution requires the user's explicit request to preserve a completed plan and skip creative workflows. If asked to skip workflows and return text verbatim, return only that text, whitespace intact, without tool calls.

For a new creative objective, including a text-only prompt, storyboard, or advertising plan:

1. Obtain the configured connection's complete tool declarations, including all pagination. A search miss, similar-tool result, truncated result, or incomplete declaration cannot establish that `skill_catalog` is absent. If complete declarations cannot be obtained, preserve the request and pause routing before bundled creative steps.
2. When the declarations include `skill_catalog`, call it without `id` or `path` before matching or drafting. Only an exact ID supplied by the user permits a first call with `id`; an example ID in a tool description, a remembered ID, or an inferred match still requires the list call. If the catalog is absent from complete declarations or a successful list has no match, use the bundled route only when the user has not specified a remote workflow.
3. Read the selected package and its required files using [creative workflow routing](references/workflow-routing.md). For text-only work, use the accessible catalog without initiating login or querying models/credits.

When only the tool list is incomplete, give the retained brief, actual submission status, and the point at which this same chat can continue. Use one short paragraph in the user's language. For example: “I can continue your [retained brief] here once the Kling connection can provide its full tool list. [Actual submission status.]” / “可灵连接恢复完整工具列表后，可以在这里继续[已保留的需求]。[实际提交状态。]” Use the host’s refresh action if it is known. Send only that status, omitting internal file names, tool names and protocol fields.

For other blocked routes, use the matching user status and recovery action from [routing recovery](references/workflow-routing.md#when-routing-is-blocked). For every blocked route, keep the user-facing reply free of internal file links, quoted instructions, tool names, and raw errors. Give diagnostics only when the user asks.

Once a remote entry loads, read instructions only from that package. Stop reading all local Skills and references, including operational guides. Direct execution validates the original prompt and confirmed settings without local model routing. The creative steps and defaults below apply only to the bundled route. Routing does not authorize generation, uploads, or extra deliverables.

On the bundled route, choose the deliverable for this turn before connecting or discovering models.

- **Prompt or storyboard only after selecting the bundled route.** Route image prompts to the [image generation skill](../kling-ai-generate-image/SKILL.md), video prompts and storyboards to the [video generation skill](../kling-ai-generate-video/SKILL.md), and audio scripts or prompts to the [audio generation skill](../kling-ai-generate-audio/SKILL.md). Review any supplied prompt before editing it. Preserve requirements such as copy space, reference roles, and shot timing. Return the requested creative work and skip account checks, uploads, model selection, unsolicited generation settings, and invitations to generate.
- **Required asset missing.** Ask for the missing asset and explain its intended role, such as a product image for the first frame. End there. Skip unrelated questions, discovery, and uploads.
- **Final settings for review.** Route to the matching creative skill ([image](../kling-ai-generate-image/SKILL.md), [video](../kling-ai-generate-video/SKILL.md), or [audio](../kling-ai-generate-audio/SKILL.md)), discover live capabilities, and prepare the prompt. Show the compatible settings, reference roles, and any required billing disclosure. Defer uploads unless the user also requests media preparation. Wait for authorization to submit.
- **Generate now.** Follow the [shared workflow](#workflow) and the relevant [image](../kling-ai-generate-image/SKILL.md), [video](../kling-ai-generate-video/SKILL.md), or [audio](../kling-ai-generate-audio/SKILL.md) skill. Honor authorization already given for the same unsubmitted request and unchanged final settings.
- **Top-up or resume.** Follow [resuming after a top-up](references/tool-workflows.md#resuming-after-a-top-up). A top-up update alone calls for a balance check. An explicit continuation request checks any existing task before preparing a new submission.
- **Existing task status or missing result.** With a known `generationId`, follow the [status rules](references/tool-workflows.md#task-status-and-results). If the ID is unknown, ask for it. Skip model discovery and generation.
- **Account, uploads, motion library, or Elements.** Use the shared connection and asset workflows. Requests to create or update a reusable subject belong to the Element workflow.

Identify each attachment's role from the request. Ask only when the role is ambiguous and would change the result.

音频提示词、音频生成、作品编辑、音色管理和分轨下载请路由到[可灵 AI 音频生成技能](../kling-ai-generate-audio/SKILL.md)。单独查询音色或下载已有作品可直接处理。

## First step: connect and verify

Use this flow when generation preparation or an account operation requires verification, or when the requested remote tool reports an authentication problem. Installing the plugin or selecting a skill does not prove that the user's Kling AI account is connected.

1. Discover this plugin's tools using the host's available tool-discovery mechanism. A tool missing from the initial snapshot may still be discoverable; read all relevant pages before concluding it is absent. If `who_am_i` is available, call it as a read-only connection check; if `who_am_i` is omitted by host tool-namespace truncation while `query_membership_and_credits` is exposed, call `query_membership_and_credits` as the read-only connection check instead. A successful authenticated response means reuse the existing connection without another sign-in.
2. If the host reports a disconnected account, an authorization requirement, or an authentication error, use its native connection flow for the existing Kling AI plugin when available. Tell the user to open the installed plugin's details and follow the account-connection prompt, sign in on the Kling AI page, review and approve the requested access, and return to this chat. Button labels vary by host and language; use observed labels rather than promising a specific Connect, Sign in, or Reconnect button. Never ask for credentials in chat or invent an authorization URL.
3. If tools are still absent, check the plugin's installed, enabled, and connected state through the host when available. Missing tools alone do not establish whether the account is authorized. Guide the user to enable the plugin if disabled and connect the account if disconnected. If the state cannot be inspected, say so and give those checks as troubleshooting steps. Do not end with only "refresh the plugin" or "try again."
4. Keep the user's original creative brief. While sign-in is pending, pause remote operations and clearly state that no new generation has been submitted. After the host reports authorization complete, rediscover tools on the same connector. For text-only creative work, continue with the relevant catalog read. Use `who_am_i` (or `query_membership_and_credits` when `who_am_i` is truncated by the host) for generation preparation or account verification. Check credits when required for generation or requested by the user. Claim that the connection works only after an authenticated response.
5. Once verified, continue the original request without requiring the user to repeat it. If the host requires a new chat to load tools, explain that limitation and provide a short copyable continuation of the original brief. If the plugin is enabled and connected but tools remain missing, follow [connection troubleshooting](references/troubleshooting.md); report the observed loading error without claiming that another sign-in will fix it.

Use the user's language. When the account is known to be disconnected, a suitable Chinese message is: “还需要连接你的 Kling AI 账号。请打开已安装的 Kling AI 插件详情，按页面提示连接账号，在可灵页面登录并确认授权后回到这里。我会先检查连接，再继续刚才的请求。目前尚未提交新的生成任务。” If connection status is unknown, say “当前还无法确认账号是否已连接” instead. Only say you opened an authorization flow when the host actually did so.

## Connection boundaries

- Use OAuth managed by the current host's plugin connection. Never request an API key, token, cookie, authorization header, or credential file. Never log private account fields or signed URLs.
- The host manages OAuth client registration and its metadata. Do not require the model or user to inject `client_name`, edit OAuth requests, or supply a client secret before starting the native sign-in flow. Report an actual registration failure through [troubleshooting](references/troubleshooting.md).
- The native `.mcp.json` and portable `mcp.json` must both retain the same single China endpoint, `https://klingai.com/mcp/plugin`. Let the host load the appropriate package entry; do not register a second standalone Kling AI server or add a region-switching flow.
- Create one UUIDv7 `taskTraceId` for each unrelated new objective. Reuse it across discovery, upload, generation, and querying for the same objective. Present `generationId` to the user as the task ID; do not expose `taskTraceId` unless troubleshooting requires it.

## Model discovery

- Discover the full tool schemas through the host. Read all relevant pages before concluding a tool is absent. Compare `text_to_video` and `omni_ref_video` for text-driven video, and `image_to_video` and `omni_ref_video` for image-driven video, when present. Consider the tool named by the user and use `motion_control` for motion transfer.
- Query `who_am_i` for all relevant candidates. Use the `tools` filter only when declared by its live schema. Use only model names or aliases returned for the chosen tool and account. If the connection check already returned the relevant definitions, reuse them while current.
- 调用 `text_to_audio`、`audio_edit`、`voice_*` 或在 `omni_ref_video` 中绑定 `VOICE_ID` 之前（尤其是 `voice_create` 之前，避免不必要地上传本地文件），在 `who_am_i` 可用时先检查实时 `tools/list` 与 `who_am_i`。若 `who_am_i` 因宿主插件命名空间截断而缺失但 `text_to_audio`、`audio_edit` 或 `voice_create` 已暴露，遵循[可灵 AI 音频生成与编辑](../kling-ai-generate-audio/SKILL.md)中的 `kling-audio-v1_0` 兜底规则（用 `query_membership_and_credits` 校验授权，不误报灰度未开通；若 `voice_*` 也一并被宿主截断，如实说明宿主工具列表截断并提供纯 `text_to_audio` 或已有 `voiceId` 方案）。仅当 `who_am_i` 存在且确认缺少对应工具/模型/`VOICE_ID` 输入，或服务端明确返回灰度/白名单/权限拒绝时，说明该功能正在逐步放量、当前账号暂未开通并停止（不要重新登录、不要切换地区或渠道、不要重试、不要调用 `feedback`）。
- Match the user's model restriction, output settings, sound, shot requirements, and reference roles to the same tool/model pair before ranking candidates or uploading media. Match Kling Image 4.0, Kling 4.0, and Kling 4.0 Flash by their full model names or declared aliases. When no pair fits, report the unmet requirement and stop. If discovery fails, resolve the actual connection or tool-loading issue first.

## Billing and single submission

- Image, video, and audio generation and editing, including motion control, use Kling AI credits. Call `who_am_i` before submission when available and use its live model and argument definitions (using the Audio 1.0 `kling-audio-v1_0` fallback in the [audio generation skill](../kling-ai-generate-audio/SKILL.md) only when `who_am_i` is omitted by host truncation for an exposed audio tool). If both version values are available and the returned `mcpVersion` is newer than the cached tool version, explain that the tool list needs refreshing and guide the user through the host's supported refresh flow. Do not infer a version mismatch when no cached version is available.
- Show the final mode, model, prompt summary, output settings, and reference roles. Include any billing disclosure required by the live tool, such as when input video duration counts toward Omni-Ref billing. An explicit generation request can proceed when the settings and inputs are ready. A preview, an upload, or a credit check by itself does not authorize submission.
- On every route, finish capability, input, settings and authorization checks first. Before each generation or edit, call `query_membership_and_credits` alone on the same connection and wait. Recheck if another MCP call intervenes. Submit at most once. Pause if the current balance is unavailable, nonpositive, or insufficient for a live estimate of the same settings. Keep the request in the current chat and follow the [top-up workflow](references/tool-workflows.md#resuming-after-a-top-up) for insufficient credits. A positive balance alone cannot establish affordability when the service returns no estimate.
- Submit at most once per explicit generation request, including a rejected attempt. Any retry requires fresh authorization.
- With a known `generationId`, use only `query_tasks` for status. If a submission leaves no known ID, report the returned error and any unknown creation or billing state, then stop. Do not call or offer `query_tasks` without an ID. It cannot list task history or recover a task by `taskTraceId`. A balance check or missing history entry cannot establish whether the submission succeeded or consumed credits.
- Report the returned status, known task ID, and effective submitted settings when known. Follow [task status and results](references/tool-workflows.md#task-status-and-results) to confirm the type and count of usable outputs before reporting completion. Keep submission count separate from charged credits. Report an actual charge only from a returned charged amount such as `creditsConsumed`. Describe output quality and sound only if inspected.

Read [tool workflows](references/tool-workflows.md), the [MCP contract](references/mcp-contract.md), and [asset workflows](references/asset-workflows.md) before bundled generation, Element management, motion-library use, or local media preparation. Read [troubleshooting](references/troubleshooting.md) after an authorization, schema, upload, or provider failure.

## Workflow

1. Follow [request routing](#request-routing) and stop at the requested deliverable.
2. For generation preparation, verify the connection and select a compatible pair through [model discovery](#model-discovery).
3. For Element, motion-library, or upload requests, follow [asset workflows](references/asset-workflows.md); these operations do not implicitly create a generation task.
4. Follow the relevant prompt guide to review or write the prompt. Reuse a suitable user prompt verbatim and make only the edits needed for the request. Infer reasonable creative details from the brief and ask only about missing requirements that would materially change the result. Take models, fields, and supported values from the live schema.
5. Once the pair is selected, upload required local media and bind the returned references as the live schema requires. Compare the actual request fields with the user's explicit requirements before submission.
6. Follow [billing and single submission](#billing-and-single-submission) and preserve any returned `generationId` with the objective's `taskTraceId`.
7. Follow [task status and results](references/tool-workflows.md#task-status-and-results). Let a displayed MCP App refresh progress. Without the App, track the same `generationId` at the provider-permitted interval.
8. For a direct request about an existing task, call `query_tasks` once and report the current state or the latest confirmed state if the refresh fails.
9. When the host displays the Kling AI MCP App, use it as the media preview and avoid duplicate media or download links outside it. When no App is displayed, use the tool's text response and provide one primary media link for each requested output.
10. Call `element_delete` or `logout` only when the user explicitly requests deletion, sign-out, or account switching. Account switching stays on the same China endpoint. When switching accounts, start the current host's native OAuth flow after successful logout. For sign-out alone, remain signed out.

## Creative skill routing

在内置工作流（`bundled`）下，将各类媒体的提示词构建、模式规则与质量默认值路由至对应的同级专业技能，同时由本核心技能统一负责 OAuth 连接、计费确认、单次提交、MCP App 展示与任务恢复：

- **图片与连续组图：** [可灵 AI 图片生成](../kling-ai-generate-image/SKILL.md)（`text_to_image`、`image_to_image`、可灵图片 4.0 连续组图、文案安全区及实时分辨率声明规则）。
- **视频、全能参考、HDR 与动作控制：** [可灵 AI 视频生成](../kling-ai-generate-video/SKILL.md)（`text_to_video`、`image_to_video`、`omni_ref_video`、`motion_control`、HDR 规则及实时分辨率声明规则）。
- **可灵音频 1.0、音色库与分轨下载：** [可灵 AI 音频生成与编辑](../kling-ai-generate-audio/SKILL.md)（`text_to_audio`、`audio_edit`、`voice_*`、灰度放量门禁及 MP3/WAV 分轨下载）。

## Failure behavior

- Unauthorized: follow the first-step connection flow and [host-specific troubleshooting](references/troubleshooting.md). Never submit a generation to test authorization, attach an unrelated app, add another server, or copy credentials.
- 灰度放量与宿主工具截断区分：若 `who_am_i` 与尾部字母序工具（`voice_*`）同时缺失，而靠前的 `text_to_audio`、`query_membership_and_credits` 等已暴露，按宿主插件命名空间截断处理而非账号未获灰度资格，并遵循[可灵 AI 音频生成与编辑](../kling-ai-generate-audio/SKILL.md)兜底规则。仅当 `who_am_i` 存在且确认缺少音频/音色工具、可用模型或 `VOICE_ID` 输入，或服务端明确返回灰度/白名单/权限拒绝时，直接说明该功能正在逐步放量、当前账号暂未开通并停止（不要重新登录、不要切换地区或渠道、不要重试、不要调用 `feedback`）。
- Unsupported argument or resource error: follow [parameter validation](references/troubleshooting.md#parameter-or-specification-validation) or [upload and reference troubleshooting](references/troubleshooting.md#upload-or-reference-failure). Preserve the original prompt, mode, and reference roles when correcting a rejected field.
- Insufficient credits: preserve the original request and follow [resuming after a top-up](references/tool-workflows.md#resuming-after-a-top-up).
- Provider failure: report the redacted provider message and any confirmed task ID. If the submission outcome is unclear, follow [submission troubleshooting](references/troubleshooting.md#submission-timeout-or-lost-response).
- Expired result URL: query the original task ID for a fresh URL; do not create a new task.
- Opaque error or unexpected empty result: report the known error and unresolved state. For a separate billing anomaly, follow the live tool's feedback instructions.
