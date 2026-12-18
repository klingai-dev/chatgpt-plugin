# Video model fit and Omni-Ref

Compare compatible dedicated video, draft-upgrade, and Omni-Ref tools using the [live discovery workflow](../../kling-ai/SKILL.md#model-discovery). A text-only request can use a `text_to_video` model or an Omni-Ref model that accepts zero media inputs. A model's arguments and inputs apply only to its own tool/model pair.

## Default video model and membership rules

- **Live `who_am_i` field-level authority and `skill_catalog` pointer forwarding:**
  - Model capabilities, supported input combinations, audio/SFX behavior (including prompt-driven native audio when no separate toggle is declared), and any remote workflow pointers declared in live `who_am_i` (`description`, `inputs[].description`, `arguments[]`) always override static summaries or examples in this plugin.
  - Whenever live `who_am_i` (a model's `description` or `inputs[].description`) instructs calling `skill_catalog` for a specific workflow ID to handle a requested capability (such as multi-image reference or specialized flows), call `skill_catalog` with that exact ID and follow the loaded workflow (passing top-level `workflowSource` when declared by the tool schema) instead of blocking or forcing a different model/tool.
  - Both members and non-members can use `kling-video-v4_5_preview` whenever it is returned in live `who_am_i` (with live defaults `1080p` / `30s` for members and `480p` / `10s` for non-members).
  - Never assume `kling-video-v4_5_preview` is present without checking live `who_am_i`, never pre-block or force-downgrade a non-member account when live `who_am_i` includes `kling-video-v4_5_preview`, and never submit a model ID omitted from `who_am_i`.
- **When the user leaves the video model unspecified** (and no remote `skill_catalog` workflow is active):
  - **When `kling-video-v4_5_preview` is in live `who_am_i` (both members and non-members):**
    - For **pure text-to-video (`text_to_video`)** and **single-first-frame or first-and-last-frame image-to-video (`image_to_video`)** (`first_image` required; tail-frame-only unsupported; without intermediate keyframes, reference video/audio, or Elements): default to **Kling 4.5 Preview (`kling-video-v4_5_preview`)** and **preserve its live `who_am_i` defaults** (`1080p` + `30s` for members; `480p` + `10s` for non-members).
    - Do **not** force `1080p` or `30s` onto non-members whose live `who_am_i` defaults/caps are `480p` / `10s`, do **not** override a member's `30s` default with the `5s`/`10s` heuristic used for 4.0/other models, and do **not** downgrade a member's `1080p` default to `480p` unless the user explicitly asks for a `480p` draft, preview, or lower credit cost.
    - For **multi-image, video reference, audio/voice reference (`VOICE_ID`), Elements, intermediate keyframes (`keyframe_*`), or video modification/editing**: when live `who_am_i` does not declare a `skill_catalog` workflow pointer for the requested model/capability, route to the compatible tool/model listed in live `who_am_i`—defaulting to **Kling 4.0 (`kling-video-v4_0`)** on `omni_ref_video` (or keyframe `image_to_video`), or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** when speed or credit savings are prioritized.
  - **When `kling-video-v4_5_preview` is absent from live `who_am_i`:**
    - Automatically fall back to a compatible model available in that account's live `who_am_i` (such as `kling-video-v4_0` or `kling-video-v4_0_flash`) and state the chosen model in the proposed settings.
- **Two-option guidance when an explicitly requested model or setting is omitted from `who_am_i` or rejected with `"This feature is not available for the current account tier."` / `AUTH.MembershipNeed`** (e.g., `kling-video-v4_5_preview` omitted from `who_am_i`, or a non-member requesting `1080p`, `30s`/`31`–`45`s single-video duration, or `draft_to_final_video`):
  - Do **not** silently switch models and do **not** just stop with an error and no alternative (no re-login, region switching, retry, or `feedback`). Explain the account-tier limitation and present **two clear options** for the user to choose:
    - **Option 1 — Upgrade / subscribe to Kling Membership:** review plans and upgrade on the official Kling website (prefer any dynamic official URL returned by MCP `tools/list` / `query_membership_and_credits`, or visit `https://kling.ai/app/membership/membership-plan?r=26`), then continue in this session after upgrading;
    - **Option 2 — Proceed with live-supported settings or another available model:** run `kling-video-v4_5_preview` with the account's live-supported settings (such as `480p` / `10s` when present in `who_am_i`), or switch to a compatible model available in live `who_am_i` (such as **Kling 4.0 (`kling-video-v4_0`)** up to `30s` / `1080p`, or **Kling 4.0 Flash (`kling-video-v4_0_flash`)** up to `20s` / `720p`; noting the duration cap if `31`–`45s` was requested, or regenerating with an available model if `draft_to_final_video` was requested), and submit once the user confirms.
- **Non-4.5 video models:** keep the `1080p` normal-delivery default (and `5s`/`10s` duration heuristic) intact for non-4.5 video models (such as `kling-video-v4_0` and test `fixture-video`).

## Kling 4.5 Preview (`kling-video-v4_5_preview`) and draft upgrade

- **Capabilities (`text_to_video` & `image_to_video`):** `duration` `3`–`45`s in 1s steps (member default `30`), `resolution` `1080p` (member default) or `480p` (draft), `aspect_ratio` `auto` (default), `21:9`, `16:9`, `4:3`, `1:1`, `3:4`, `9:16`, `imageCount` `1`–`4` (default `1`, `> 1` requires VIP/active membership), and `prompt` up to `maxPromptTokens` (`16000`).
- **`image_to_video` frame rule and live extensions:** `first_image` is **required**; supports **first frame only (`first_image`)** or **first + last frames (`first_image` + `tail_image`)**; **tail-frame-only (`tail_image` without `first_image`) is NOT supported**; explicit empty prompt `""` is allowed when `first_image` is supplied. Additional supported input combinations, audio/SFX behavior (including prompt-driven native audio), and any `skill_catalog` workflow pointers always follow live `who_am_i`.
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

- Call `who_am_i` and inspect the relevant `text_to_video`, `image_to_video`, or `omni_ref_video` model. Do not assume video `4k` is supported—defer to the model's live `who_am_i` declarations for supported HDR resolutions (for example `1080p`, or another live-declared HDR resolution). Use standard Kling 4.0 (`kling-video-v4_0`) when the live model declares HDR at the requested resolution and the account meets any stated access conditions.
- Put both `{"name":"hdr","value":"hdr"}` and a compatible live-declared `resolution` (such as `1080p`, or `4k` only if declared by `who_am_i`) in `arguments`. The default HDR mode is `none`, so passing resolution alone leaves HDR off. If the user requests HDR without a resolution, apply the video quality defaults among live-declared HDR resolutions (preferring `1080p` when supported).
- Kling 4.0 Flash is limited to 720p SDR. If the user requests an unsupported resolution such as `4K`, or if the requested HDR/resolution combination conflicts or is not exposed by the connected account, explain the live limit before submission and ask the user before changing resolution (never silently downgrade).
- If a video supplied for Omni-Ref or editing is known to be HDR, ask for an SDR copy before using it as an input.

## Sound and shot requirements

- Required silence needs a declared setting that disables sound or an explicit guarantee of silent output. Check both generated sound and retained source sound before ranking candidates. A text-to-video name, an absent audio field, or a prompt requesting silence does not establish this capability.
- Check the selected model's own `description`, `arguments`, and `inputs` in live `who_am_i` for audio references, generated sound, prompt-driven native audio (when no separate toggle is declared), and original-sound retention. Apply declared dependencies and mutual exclusions such as `enable_audio` versus `keepOriginalSound`. Disable unrequested sound or other content-expanding defaults when a legal off value exists. Omitting `music_prompt` does not guarantee no music.
- For a continuous-shot request, describe the shot in the prompt. If a smart-shot control such as `prefer_multi_shots` only allows `true`, follow the live schema and explain the limit. A fixed true value does not establish that every result has cuts. A hard single-shot requirement needs a declared guarantee before submission.

## References and binding

- Identify each reference's intended role: start frame, end frame, identity, product, style, video, or audio. Use only the selected model's declared input names and types. Do not reuse a model name or argument from another tool unless the current tool also declares it.
- For a named Element, list and resolve its real ID, then call `element_get`. Follow [asset workflows](../../kling-ai/references/asset-workflows.md#using-elements-in-generation) for both the structured `elements` binding and prompt reference. Verify resource-type support; an Element does not replace a required image.
- Put audio in the model-declared audio input slot. Distinguish music, rhythm, or another supported reference purpose. An audio reference and generated-sound controls are separate settings; enabling sound does not supply audio or guarantee voice cloning or exact dialogue. Before binding `VOICE_ID` in `omni_ref_video`, check live `tools/list` and `who_am_i` to confirm `VOICE_ID` input support; if unavailable or refused due to gradual rollout, allowlist, or account permission, explain that the feature is rolling out gradually and is not yet enabled for this account, then stop (no re-login, no region/channel switch, no retry, no `feedback`).
- Check required inputs, per-type limits, combined limits, durations, and mutually exclusive settings. Preserve every user-required reference; if the combination is unsupported, explain the restriction before submission.
- Reuse accepted attachment references or complete the live upload workflow. Never submit a local path or invent a media URL.

## Submission

Follow the core submission rules, including any requirement in the current tool description to explain reference-video charges. Do not invent prices. Retain `generationId` and follow the shared progress and result rules. When the host displays the MCP App, use it to show the result. Missing tools, failed discovery, or unsupported references do not authorize a different workflow or another submission.
