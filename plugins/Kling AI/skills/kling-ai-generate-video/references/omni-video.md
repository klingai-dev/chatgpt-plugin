# Video model fit and Omni-Ref

Compare compatible dedicated video, draft-upgrade, and Omni-Ref tools using the [live discovery workflow](../../kling-ai/SKILL.md#model-discovery). A text-only request can use a `text_to_video` model or an Omni-Ref model that accepts zero media inputs. A model's arguments and inputs apply only to its own tool/model pair.

## Default video model and membership rules

- **Visibility and availability strictly follow live `who_am_i` (and `query_membership_and_credits`):**
  - For some users/accounts `kling-video-v4_5_preview` (or `draft_to_final_video`) **may not appear in `who_am_i` at all (invisible)**, while for other non-member accounts it **may appear in `who_am_i` (visible) but require an active Kling membership** (returning `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed` before billing).
  - Never assume `kling-video-v4_5_preview` is present without checking live `who_am_i`, and never submit a model ID omitted from `who_am_i`.
- **When the user leaves the video model unspecified** (and no remote `skill_catalog` workflow is active):
  - **Active Kling members with `kling-video-v4_5_preview` in live `who_am_i`:**
    - For **pure text-to-video (`text_to_video`)** and **single-first-frame or first-and-last-frame image-to-video (`image_to_video`)** (`first_image` required; tail-frame-only unsupported; without intermediate keyframes, reference video/audio, or Elements): default to **Kling 4.5 Preview (`kling-video-v4_5_preview`)** with **`1080p` resolution and `30s` duration (`1080p` + `30s`)**.
    - Keep `1080p` and `30s` when unspecified—do **not** override 4.5 Preview's `30s` default with the `5s`/`10s` heuristic used for 4.0/other models, and do **not** downgrade to `480p` unless the user explicitly asks for a `480p` draft, preview, or lower credit cost. If the user profile is unavailable and live `who_am_i` defaults to `480p` / `10s`, follow live `who_am_i` defaults (`480p`, `10s`).
    - For **multi-image, video reference, audio/voice reference (`VOICE_ID`), Elements, intermediate keyframes (`keyframe_*`), or video modification/editing**: Kling 4.5 Preview does not support those inputs—default to **Kling 4.0 (`kling-video-v4_0`)** on `omni_ref_video` (or keyframe `image_to_video`), or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** when speed or credit savings are prioritized.
  - **Accounts that do NOT support `kling-video-v4_5_preview`** (absent from live `who_am_i` or `query_membership_and_credits` confirms a non-member):
    - Automatically fall back / downgrade to a compatible model available in that account's live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings.
- **Two-option guidance when the user explicitly requests Kling 4.5 / 4.5 Preview, `31`–`45`s single-video duration, or `draft_to_final_video` on an unsupported / non-member account** (absent from `who_am_i`, confirmed non-member via `query_membership_and_credits`, or rejected with `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`):
  - Do **not** silently switch models and do **not** just stop with an error and no alternative (no re-login, region switching, retry, or `feedback`). Explain that the current account does not support Kling 4.5 Preview (requires active Kling membership, per live `who_am_i` and account tier) and present **two clear options** for the user to choose:
    - **Option 1 — Upgrade / subscribe to Kling Membership:** review plans and upgrade on the official Kling website (prefer any dynamic official URL returned by MCP `tools/list` / `query_membership_and_credits`, or visit `https://klingai.com/app/membership/membership-plan?r=26`), then continue in this session after upgrading;
    - **Option 2 — Downgrade to an available model:** switch to a compatible model available in the account's live `who_am_i` (such as **Kling 4.0 (`kling-video-v4_0`)** up to `30s` / `1080p`, or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** up to `20s` / `720p`; noting the duration cap if `31`–`45s` was requested, or regenerating with an available model if `draft_to_final_video` was requested), and submit once the user confirms the downgrade.
- **Non-4.5 video models:** keep the `1080p` normal-delivery default (and `5s`/`10s` duration heuristic) intact for non-4.5 video models (such as `kling-video-v4_0` and test `fixture-video`).

## Kling 4.5 Preview (`kling-video-v4_5_preview`) and draft upgrade

- **Capabilities (`text_to_video` & `image_to_video`):** `duration` `3`–`45`s in 1s steps (member default `30`), `resolution` `1080p` (member default) or `480p` (draft), `aspect_ratio` `auto` (default), `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `imageCount` `1`–`4` (default `1`, `> 1` requires VIP/active membership), and `prompt` up to `maxPromptTokens` (`16000`).
- **`image_to_video` frame rule:** `first_image` is **required**; supports **first frame only (`first_image`)** or **first + last frames (`first_image` + `tail_image`)**; **tail-frame-only (`tail_image` without `first_image`) is NOT supported**; explicit empty prompt `""` is allowed when `first_image` is supplied. No intermediate `keyframe_*`, no reference audio/video, and no Elements.
- **`draft_to_final_video` (480p-to-1080p final upgrade):** upgrades a completed, non-expired 480p draft (`canUpscaleFinal=true` in `query_tasks`) to 1080p final using `model: "kling-video-v4_5_preview"` and `arguments: [{"name": "source_work", "value": "<latest workRef>"}]`. Omit `prompt` and `inputs` (restored server-side). Requires active Kling membership, explicit user approval, and an immediate pre-submit `query_membership_and_credits` check.
- **`query_tasks` draft metadata:** 480p drafts return `sampleInfo` (`isSample`, `ttlDays`, `expireTime`, `isExpired`, `expireTip`), `canUpscaleFinal`, and `workRef`. When delivering a 480p draft in text fallback (including ChatGPT where video results always deliver text links), surface `sampleInfo.expireTip` (or `ttlDays` / `expireTime`) and `canUpscaleFinal`.

## Kling 4.0, Kling 4.0 Flash, and video modification

- Match a named model to the complete name or alias in the account's live discovery results. Confirm that the selected tool and model support the requested settings.
- Kling 4.0 (`kling-video-v4_0`) supports first, last, and intermediate keyframes (`keyframe_*`) for image-to-video, and Omni-Ref (`omni_ref_video`) with images, videos, audio (`VOICE_ID` or audio URL where declared), and Elements. It supports 3–30 seconds at 720p, with 1080p and 4K for eligible accounts.
- Kling 4.0 Flash (`kling-video-v4_0_flash`) uses a single first frame for image-to-video and supports Omni-Ref with images, videos, and Elements. Its documented duration is 3–20 seconds at 720p. For a separate audio reference, use Kling 4.0 Omni-Ref when its live schema exposes an audio input slot.
- **Video modification / editing (`omni_ref_video`):** there is no separate `video_edit` tool—video modification uses `omni_ref_video` (`kling-video-v4_0` with `video_1` `URL` from `works[].url`, never `workRef`), which requires short edge `>= 700px` (`inputs.video_*:shortEdgePx >= 700`) and `3`–`30`s duration:
  - `480p` drafts cannot be modified directly because their short edge is `< 700px`—upgrade to `1080p` via `draft_to_final_video` first (when `<= 30s`).
  - `1080p` videos `<= 30s` satisfy short edge `>= 700px` and `3`–`30`s duration and can be modified via `omni_ref_video`.
  - `1080p` videos `> 30s` exceed `omni_ref_video`'s 30s input limit and cannot be modified.

## HDR output

- 调用 `who_am_i` 检查对应的 `text_to_video`、`image_to_video` 或 `omni_ref_video` 模型。不要假定视频支持 `4k`，HDR 可用分辨率完全以 `who_am_i` 实时声明为准（例如 `1080p` 或模型实时声明的其他 HDR 分辨率）。仅当实时模型声明支持对应分辨率的 HDR 且当前账号满足条件时，使用标准版可灵 4.0（`kling-video-v4_0`）。
- 在 `arguments` 中同时传入 `{"name":"hdr","value":"hdr"}` 以及实时声明兼容的 `resolution`（如 `1080p`，仅在 `who_am_i` 明确声明支持时才使用 `4k`）。默认 HDR 模式为 `none`，只传分辨率不会开启 HDR。若用户要求 HDR 但未指定分辨率，在实时声明支持的 HDR 分辨率中按视频质量默认值选择（支持时优先 `1080p`）。
- 可灵 4.0 Flash 仅支持 720p SDR。若用户要求当前不支持的分辨率（如 `4K`），或请求的 HDR 与分辨率组合冲突、当前账号未开放，提交前先向用户说明实时限制并询问是否调整，绝不静默降级。
- If a video supplied for Omni-Ref or editing is known to be HDR, ask for an SDR copy before using it as an input.

## Sound and shot requirements

- Required silence needs a declared setting that disables sound or an explicit guarantee of silent output. Check both generated sound and retained source sound before ranking candidates. A text-to-video name, an absent audio field, or a prompt requesting silence does not establish this capability.
- Check the selected model's own `arguments` and `inputs` for audio references, generated sound, and original-sound retention. Apply declared dependencies and mutual exclusions such as `enable_audio` versus `keepOriginalSound`. Disable unrequested sound or other content-expanding defaults when a legal off value exists. Omitting `music_prompt` does not guarantee no music.
- For a continuous-shot request, describe the shot in the prompt. If a smart-shot control such as `prefer_multi_shots` only allows `true`, follow the live schema and explain the limit. A fixed true value does not establish that every result has cuts. A hard single-shot requirement needs a declared guarantee before submission.

## References and binding

- Identify each reference's intended role: start frame, end frame, identity, product, style, video, or audio. Use only the selected model's declared input names and types. Do not reuse a model name or argument from another tool unless the current tool also declares it.
- For a named Element, list and resolve its real ID, then call `element_get`. Follow [asset workflows](../../kling-ai/references/asset-workflows.md#using-elements-in-generation) for both the structured `elements` binding and prompt reference. Verify resource-type support; an Element does not replace a required image.
- Put audio in the model-declared audio input slot. Distinguish music, rhythm, or another supported reference purpose. An audio reference and generated-sound controls are separate settings; enabling sound does not supply audio or guarantee voice cloning or exact dialogue. 在 `omni_ref_video` 中绑定 `VOICE_ID` 之前，先核对实时 `tools/list` 和 `who_am_i` 确认模型支持 `VOICE_ID` 输入；若不可用或服务端返回灰度/白名单/权限拒绝，说明该功能正在逐步放量、当前账号暂未开通并停止（不重新登录、不切换地区/渠道、不重试、不调用 `feedback`）。
- Check required inputs, per-type limits, combined limits, durations, and mutually exclusive settings. Preserve every user-required reference; if the combination is unsupported, explain the restriction before submission.
- Reuse accepted attachment references or complete the live upload workflow. Never submit a local path or invent a media URL.

## Submission

Follow the core submission rules, including any requirement in the current tool description to explain reference-video charges. Do not invent prices. Retain `generationId` and follow the shared progress and result rules. When the host displays the MCP App, use it to show the result. Missing tools, failed discovery, or unsupported references do not authorize a different workflow or another submission.
