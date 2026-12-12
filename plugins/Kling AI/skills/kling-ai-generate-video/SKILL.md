---
name: kling-ai-generate-video
description: Write Kling AI (可灵) video prompts and storyboards, prepare video settings including HDR (高动态范围), Omni-Ref (全能参考), keyframes, and motion control for review, and submit authorized video generations in ChatGPT and Codex.
---

# Kling AI video generation

If asked to skip workflows and only return the original text, preserve every character and space. Use no tools and add no labels, quotes or commentary. Use this entry first for routing, including prompt-only requests: follow [creative workflow routing](../kling-ai/references/workflow-routing.md) before applying the creative rules below. If an official remote workflow is already active or is selected, stop using this skill and its references for that objective; follow the official package instead. If complete tool declarations confirm `skill_catalog` is absent or a successful catalog lookup has no match, continue with the bundled workflow unless the user explicitly required an official workflow. A catalog/read failure or incomplete tool discovery does not permit fallback.

If routing selects or retains `direct`, stop here and use the routing reference's [direct execution](../kling-ai/references/workflow-routing.md#direct-execution) path. None of the prompt guidance, workflow steps, model preferences, or quality defaults below apply. Continue an existing `bundled` route without rediscovering the catalog.

Deliver the user's current step. For prompt or storyboard-only work, read [motion and shots](references/motion-and-shots.md) to review or write the text, preserve shot timing and reference roles, and return the requested text. Skip account checks, uploads, model selection, unsolicited generation settings, and invitations to generate.

If a required reference asset is missing (such as a first-frame product image), ask only for that asset and explain its intended role before starting discovery or uploads. Follow the [core Kling AI skill](../kling-ai/SKILL.md) for OAuth connection, billing, single submission, MCP App result display, and task status.

Read [video model fit and Omni-Ref](references/omni-video.md) before selecting a video pair, especially for sound, HDR, shot control, and references. Read [scene patterns](references/scene-patterns.md) for product, advertising, social, or cinematic work. For Elements, the motion library, or local media uploads, also read [asset workflows](../kling-ai/references/asset-workflows.md).

## Workflow

For a request to continue after topping up credits, start with [resuming after a top-up](../kling-ai/references/tool-workflows.md#resuming-after-a-top-up) first.

1. Resolve missing requirements that materially affect the result: destination and aspect ratio, duration, required references, dynamic range (HDR or SDR), protected facts, narration or copy, or shot structure.
2. Create or reuse the objective's UUIDv7 `taskTraceId`, verify the connection, and discover candidates through [model discovery](../kling-ai/SKILL.md#model-discovery) and [video model fit and Omni-Ref](references/omni-video.md). Compare `text_to_video` and `omni_ref_video` for text-driven video, and `image_to_video` and `omni_ref_video` for image-driven video, when present. Use `motion_control` for motion transfer.
3. Match the user's model restriction, output settings (including explicit resolutions such as `1080p` and HDR conditions), sound requirements, shot requirements, and reference roles to the same live tool/model pair before uploading media. If no pair fits, explain the unmet requirement and stop.
4. Preserve each reference role when selecting and binding inputs. A required first frame needs a first-frame input. Upload required local media when needed and stop on upload failure. Before binding `VOICE_ID` in `omni_ref_video`, check live `tools/list` and `who_am_i` to confirm `VOICE_ID` input support; if unavailable or refused due to gradual rollout, allowlist, or account permission, explain that the feature is rolling out gradually and is not yet enabled for this account, then stop (no re-login, no region/channel switch, no retry, no `feedback`).
5. Read [motion and shots](references/motion-and-shots.md) to review or write the prompt for each new video generation, edit, or variation, including when the user supplies a complete prompt. Reuse a suitable prompt verbatim and make only the edits needed for the request.
6. Prepare and show the final mode, model, prompt summary, duration, resolution, dynamic range (when HDR is requested), ratio, output count, shot structure, reference roles, and any required billing disclosure (such as when input video duration counts toward Omni-Ref billing). Verify the serialized request against the [MCP contract](../kling-ai/references/mcp-contract.md).
7. Follow [billing and single submission](../kling-ai/SKILL.md#billing-and-single-submission): immediately before submitting, check `query_membership_and_credits` on the same connection. Submit once only when that check permits it, preserve the returned `generationId`, and follow [task status and results](../kling-ai/references/tool-workflows.md#task-status-and-results).

## Mode rules

- **Model preference:** prefer a compatible Kling 4.0 model on `omni_ref_video` when the user leaves the model open. If it does not fit, use a compatible live default or another compatible full-quality model. Prefer Kling 4.0 Flash or another speed-focused or low-cost model when the user prioritizes drafts, speed, or credit savings and the model fits the request.
- **HDR video:** follow the [HDR output rules](references/omni-video.md#hdr-output). Validate the `hdr` and `resolution` combination on the selected tool and model, bind both as structured arguments, and include HDR in the settings shown before submission.
- **Elements and motion control:** pass only reference roles supported by the selected model's live schema. For Elements, the motion library, or motion control, follow [asset workflows](../kling-ai/references/asset-workflows.md). Motion control requires a subject image and exactly one motion source: a motion-library ID or a source video. Validate motion direction and duration.
- **Multi-shot plans:** default to one primary camera movement in a five-second shot. Use multiple shots when requested or when location, time, scale, or information state changes. A multi-shot plan is one video task; do not submit one generation per shot without explicit approval for separate tasks.
- **No fabricated additions:** do not add unrequested narration, readable text, extra characters, product claims, prices, endorsements, or certifications.

## Quality defaults

Apply these defaults only during generation preparation, when the user did not specify another choice and the live schema supports them.

- **Resolution:** defer to the selected model's live `who_am_i` declarations; do not assume `4k` is supported. When the user does not specify a resolution, default to `1080p` among live-declared options (or `720p` for drafts, speed, cost, or model limitations such as Kling 4.0 Flash)—do not auto-escalate unrequested videos to `4k` as a quality tier, even for commercial or large-screen prompts. Use `4k` only when explicitly requested by the user and declared for the account and model. If the user explicitly requests an unsupported resolution such as `4K`, explain the live limit and ask before changing resolution—never silently downgrade.
- **Duration:** use about 5 seconds for one action or shot, about 10 seconds for dialogue, a complete product action, or two connected beats, and longer only when supported and narratively necessary.
- **Aspect ratio:** use `9:16` for vertical shorts, `1:1` for square feeds, and `16:9` for landscape ads or web. For image-to-video without a requested ratio, preserve the first-frame composition unless the live tool requires a ratio. Pass an explicitly requested ratio when supported, including with a first frame.
- **Output count:** generate one result unless the user requests more.

Before submission, check that the action fits the duration, camera instructions agree, subjects remain consistent across shots, and shot durations add up to the total. Claim a visual review only when the result was actually inspected.
